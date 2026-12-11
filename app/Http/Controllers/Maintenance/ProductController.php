<?php

namespace App\Http\Controllers\Maintenance;

use App\Enums\AuditAction;
use App\Http\Requests\Maintenance\StoreProductRequest;
use App\Http\Requests\Maintenance\UpdateProductRequest;
use App\Models\Product;
use App\Models\TrackingType;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'category_id' => ['nullable', 'integer', 'min:1'],
            'unit_id' => ['nullable', 'integer', 'min:1'],
            'tracking_type_id' => ['nullable', 'integer', 'min:1'],
            'requires_expiry' => ['nullable', 'boolean'],
            'status' => [
                'nullable',
                Rule::in(['active', 'retired', 'all']),
            ],
        ]);
        
        $query = Product::with([
            'category', 'unit', 'trackingType',
        ]);

        match ($filters['status'] ?? 'all') {
            'active' => $query,
            'retired' => $query->onlyTrashed(),
            'all' => $query->withTrashed(),
        };

        if (filled($filters['search'] ?? null)) {
            $search = trim($filters['search']);

            $query->where(function ($query) use ($search) {
                $query->where('code', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        foreach (['category_id', 'unit_id', 'tracking_type_id', 'requires_expiry'] as $field) {
            if (isset($filters[$field])) {
                $query->where($field, $filters[$field]);
            }
        }

        return Inertia::render("Maintenance/Products", [
            "users" => $query->orderBy('description')
                ->orderBy('id')
                ->paginate(15)
                ->withQueryString(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProductRequest $request, AuditLogger $logger): JsonResponse
    {
        $product = DB::transaction(function () use ($request, $logger) {
            $product = Product::create($request->validated());

            $logger->record(
                $request->user(),
                AuditAction::ProductCreated,
                "Created product {$product->code} - {$product->description}.",
                'products',
                $product->id,
            );

            return $product;
        });

        return response()->json(
            $product->load(['category', 'unit', 'trackingType']), 201
        );
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json(
            $product->load(['category', 'unit', 'trackingType'])
        );
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProductRequest $request, Product $product, AuditLogger $logger): JsonResponse
    {
        DB::transaction(function () use ($request, $product, $logger) {
            $product->fill($request->validated());

            if (! $product->isDirty()) {
                return;
            }

            $changes = [];

            foreach ($product->getDirty() as $field => $value) {
                $changes[$field] = [
                    'old' => $product->getOriginal($field),
                    'new' => $product->getAttribute($field),
                ];
            }

            $product->save();

            $logger->record(
                $request->user(),
                AuditAction::ProductUpdated,
                "Updated product {$product->code} - {$product->description}.",
                'products',
                $product->id,
                $changes,
            );
        });

        return response()->json(
            $product->load(['category', 'unit', 'trackingType'])
        );
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Product $product, AuditLogger $logger): JsonResponse
    {
        DB::transaction(function () use ($request, $product, $logger) {
            $product->delete();

            $logger->record(
                $request->user(),
                AuditAction::ProductRemoved,
                "Retired product {$product->code} - {$product->description}.",
                'products',
                $product->id,
            );
        });

        return response()->json([
            'message' => 'Product removed successfully.',
        ]);
    }

    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(Request $request, Product $product, AuditLogger $logger): JsonResponse
    {
        abort_unless(
            $product->trashed(), 409, 'Product is not removed.'
        );

        $product->load(['category', 'unit', 'trackingType']);

        abort_if(
            !$product->category || $product->category->trashed(), 409, 'Cannot restore product with an unavailable category.'
        );

        abort_if(
            !$product->unit || $product->unit->trashed(), 409, 'Cannot restore product with an unavailable unit.'
        );

        abort_unless(
            in_array($product->trackingType?->code, [
                TrackingType::LOT, TrackingType::SERIAL,
            ], true),
            409,
            'Cannot restore product with an invalid tracking type.'
        );

        DB::transaction(function () use ($request, $product, $logger) {
            $product->restore();

            $logger->record(
                $request->user(),
                AuditAction::ProductRestored,
                "Restored product {$product->code} - {$product->description}.",
                'products',
                $product->id,
            );
        });

        return response()->json($product);
    }
}
