<?php

namespace App\Http\Controllers\Maintenance;

use App\Enums\AuditAction;
use App\Http\Requests\Maintenance\StoreCategoryRequest;
use App\Http\Requests\Maintenance\UpdateCategoryRequest;
use App\Models\Category;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        $categories = Category::withTrashed()
            ->select(['id', 'code', 'name', 'deleted_at'])
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();
        
        $categories->getCollection()->makeVisible('code');

        return Inertia::render("Maintenance/Categories", [
            "categories" => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCategoryRequest $request, AuditLogger $logger): RedirectResponse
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

        return back()->with('success', "Category {$category->name} created.");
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
    public function update(UpdateCategoryRequest $request, Category $category, AuditLogger $logger): RedirectResponse
    {
        $old_category_name = $category->name;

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

        return back()->with('success', "Category {$old_category_name} updated.");
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Category $category, AuditLogger $logger): RedirectResponse
    {
        $category = DB::transaction(function () use ($request, $category, $logger) {
            if ($category->products()->withTrashed()->exists()) {
                throw ValidationException::withMessages([
                    'operation' => 'You cannot archive a category that is referenced by products.',
                ]);
            }

            $category->delete();

            $logger->record(
                $request->user(),
                AuditAction::CategoryRemoved,
                "Archived category {$category->name}.",
                'categories',
                $category->id,
            );

            return $category;
        });

        return back()->with('success', "Category {$category->name} archived.");
    }

    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(Request $request, Category $category, AuditLogger $logger): RedirectResponse
    {
        if (! $category->trashed()) {
            throw ValidationException::withMessages([
                'operation' => 'This category is not archived.',
            ]);
        }

        $category = DB::transaction(function () use ($request, $category, $logger) {
            $category->restore();

            $logger->record(
                $request->user(),
                AuditAction::CategoryRestored,
                "Restored category {$category->name}.",
                'categories',
                $category->id,
            );

            return $category;
        });

        return back()->with('success', "Category {$category->name} restored.");
    }
}
