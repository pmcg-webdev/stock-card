<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Category;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $categories = Category::withTrashed()
            ->orderBy('name')
            ->paginate(15);

        return response()->json($categories);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCategoryRequest $request, AuditLogger $logger): JsonResponse
    {
        $category = DB::transaction(function () use ($request, $logger) {
            $category = Category::create($request->validated());

            $logger->record(
                $request->user(),
                AuditAction::CategoryCreated,
                "Created category {$category->name}.",
                'categories',
                $category->id,
            );

            return $category;
        });

        return response()->json($category, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Category $category): JsonResponse
    {
        return response()->json($category);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCategoryRequest $request, Category $category, AuditLogger $logger)
    {
        $category = DB::transaction(function () use ($request, $category, $logger) {
            $category->fill($request->validated());

            if (! $category->isDirty()) {
                return;
            }

            $changes = [];

            foreach ($category->getDirty() as $field => $value) {
                $changes[$field] = [
                    'old' => $category->getRawOriginal($field),
                    'new' => $value,
                ];
            }

            $category->save();

            $logger->record(
                $request->user(),
                AuditAction::CategoryUpdated,
                "Updated category {$category->name}.",
                'categories',
                $category->id,
                $changes,
            );

            return $category;
        });

        return response()->json($category);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Category $category, AuditLogger $logger)
    {
        DB::transaction(function () use ($request, $category, $logger) {
            // Temporary dependency check until Product Management.
            if (
                Schema::hasTable('products')
                && DB::table('products')
                    ->where('category_id', $category->id)
                    ->exists()
            ) {
                throw ValidationException::withMessages([
                    'category' => 'This category is associated with existing products.',
                ]);
            }

            $category->delete();

            $logger->record(
                $request->user(),
                AuditAction::CategoryRemoved,
                "Removed category {$category->name}.",
                'categories',
                $category->id,
            );
        });

        return response()->noContent();
    }

    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(Request $request, Category $category, AuditLogger $logger): JsonResponse 
    {
        abort_unless(
            $category->trashed(), 409, 'This category is not removed yet.'
        );

        DB::transaction(function () use ($request, $category, $logger) {
            $category->restore();

            $logger->record(
                $request->user(),
                AuditAction::CategoryRestored,
                "Restored category {$category->name}.",
                'categories',
                $category->id,
            );
        });

        return response()->json($category);
    }
}
