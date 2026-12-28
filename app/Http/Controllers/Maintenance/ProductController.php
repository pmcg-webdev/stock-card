<?php

namespace App\Http\Controllers\Maintenance;

use App\Enums\AuditAction;
use App\Http\Requests\Maintenance\StoreProductRequest;
use App\Http\Requests\Maintenance\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\TrackingType;
use App\Models\Unit;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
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
            'sort' => ['nullable', Rule::in(['name_asc', 'name_desc', 'newest', 'oldest'])],
            'status' => [
                'nullable', 
                Rule::in(['active', 'archived', 'all']
            )],
        ]);
        $search = trim($filters['search'] ?? '');
        $status = $filters['status'] ?? 'all';
        $sort = $filters['sort'] ?? 'name_asc';
        [$sortColumn, $sortDirection] = match ($sort) {
            'name_desc' => ['description', 'desc'],
            'newest'    => ['created_at', 'desc'],
            'oldest'    => ['created_at', 'asc'],
            default     => ['description', 'asc'],
        };


        // Products Data
        $products = Product::query()
            ->with([
                'category:id,name,deleted_at', 
                'unit:id,name,deleted_at', 
                'trackingType:id,code,name'
            ])
            ->when(
                $status === 'all',
                fn ($query) => $query->withTrashed()
            )
            ->when(
                $status === 'archived',
                fn ($query) => $query->onlyTrashed()
            )
            ->when(
                filled($search),
                function ($query) use ($search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('code', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                    });
                }
            )
            ->when(
                $filters['category_id'] ?? null,
                fn ($query, $categoryId) =>
                    $query->where('category_id', $categoryId)
            )
            ->when(
                $filters['tracking_type_id'] ?? null,
                fn ($query, $trackingTypeId) =>
                    $query->where('tracking_type_id', $trackingTypeId)
            )
            ->when(
                $filters['unit_id'] ?? null,
                fn ($query, $unitId) =>
                    $query->where('unit_id', $unitId)
            )
            ->when(
                isset($filters['requires_expiry']),
                fn ($query) =>
                    $query->where('requires_expiry', $filters['requires_expiry'])
            )
            ->orderBy($sortColumn, $sortDirection)
            ->orderBy('id', $sortDirection)
            ->paginate(10)
            ->withQueryString();

        // Dropdown Data
        $categories = Category::withTrashed()->orderBy('name')->get(['id', 'name', 'deleted_at']);
        $units = Unit::withTrashed()->orderBy('name')->get(['id', 'name', 'deleted_at']);
        $trackTypes = TrackingType::query()
                ->whereIn('code', [
                    TrackingType::LOT,
                    TrackingType::SERIAL,
                ])
                ->orderBy('code')
                ->get(['id', 'code', 'name']);


        return Inertia::render('Maintenance/Products/ProductList', [
            'products' => $products,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'category_id' => (string) ($filters['category_id'] ?? ''),
                'unit_id' => (string) ($filters['unit_id'] ?? ''),
                'tracking_type_id' => (string) ($filters['tracking_type_id'] ?? ''),
                'requires_expiry' => isset($filters['requires_expiry'])
                    ? (string) (int) $filters['requires_expiry']
                    : '',
                'status' => $status,
                'sort' => $sort,
            ],
            'categories' => $categories,
            'units' => $units,
            'trackingTypes' => $trackTypes,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        // Dropdown Data
        $categories = Category::withTrashed()->orderBy('name')->get(['id', 'name', 'deleted_at']);
        $units = Unit::withTrashed()->orderBy('name')->get(['id', 'name', 'deleted_at']);
        $trackTypes = TrackingType::query()
                ->whereIn('code', [
                    TrackingType::LOT,
                    TrackingType::SERIAL,
                ])
                ->orderBy('code')
                ->get(['id', 'code', 'name']);

        // dd($trackTypes->toArray());
        
        return Inertia::render('Maintenance/Products/ProductForm', [
            'product' => null,
            'categories' => $categories,
            'units' => $units,
            'trackingTypes' => $trackTypes,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProductRequest $request, AuditLogger $logger): RedirectResponse
    {
        $data = $request->validated();

        $product = DB::transaction(function () use ($request, $logger, $data) {
            $product = Product::create(
                Arr::except($data, ['lots', 'serials'])
            );

            $logger->record(
                $request->user(),
                AuditAction::ProductCreated,
                "Created product {$product->code} - {$product->description}.",
                'products',
                $product->id,
            );

            // Add Lot/Serial if exisitng  
            $trackCode = $product->trackingType?->code;
            
            if (!empty($data['lots'])) {
                $this->addLots($product, $data['lots'], $request, $logger);
            }
            if ($trackCode === TrackingType::SERIAL && !empty($data['serials'])) {
                $this->addSerials($product, $data['serials'], $request, $logger);
            }

            return $product;
        });

        return redirect('/products')->with('success', "Product {$product->code} created.");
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
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        // Dropdown Data
        $categories = Category::withTrashed()->orderBy('name')->get(['id', 'name', 'deleted_at']);
        $units = Unit::withTrashed()->orderBy('name')->get(['id', 'name', 'deleted_at']);
        $trackTypes = TrackingType::query()
                ->whereIn('code', [
                    TrackingType::LOT,
                    TrackingType::SERIAL,
                ])
                ->orderBy('code')
                ->get(['id', 'code', 'name']);

        // Product Lot/Serial Details
        $data = $product->load([
            'category' => fn ($query) => $query->withTrashed(),
            'unit' => fn ($query) => $query->withTrashed(),
            'trackingType',
        ]);

        $productTrackCode = $data->trackingType?->code;

        $lotQuery = fn ($query) => $query
            ->select([
                'id',
                'product_id',
                'lot_number',
                'expiry_date',
            ])
            ->orderBy('lot_number');

        if ($productTrackCode === TrackingType::LOT) {
            $data->load([
                'lots' => $lotQuery,
            ]);
        } elseif ($productTrackCode === TrackingType::SERIAL) {
            $data->load([
                'lots' => $lotQuery,

                'serials' => fn ($query) => $query
                    ->select([
                        'id',
                        'product_id',
                        // 'lot_id',
                        'serial_number',
                    ])
                    ->orderBy('serial_number'),
            ]);
        }

        return Inertia::render('Maintenance/Products/ProductForm', [
            'product' => $data,
            'categories' => $categories,
            'units' => $units,
            'trackingTypes' => $trackTypes,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProductRequest $request, Product $product, AuditLogger $logger): RedirectResponse
    {
        $data = $request->validated();

        $product = DB::transaction(function () use ($request, $product, $logger, $data) {
            $product->fill(
                Arr::except($data, ['lots', 'serials'])
            );

            if ($product->isDirty()) {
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
            }

            // Add Lot/Serial if exisitng 
            $product->unsetRelation('trackingType'); 
            $trackCode = $product->trackingType?->code;
            
            if ($trackCode === TrackingType::SERIAL && $product->lots()->withTrashed()->whereNotNull('expiry_date')->exists()) {
                throw ValidationException::withMessages([
                    'tracking_type_id' => 'A product with dated lot identities cannot use SERIAL tracking.',
                ]);
            }
            if ($trackCode === TrackingType::LOT && $product->serials()->withTrashed()->exists()) {
                throw ValidationException::withMessages([
                    'tracking_type_id' => 'A product with serial identities cannot use LOT tracking.',
                ]);
            }

            if (!empty($data['lots'])) {
                $this->addLots($product, $data['lots'], $request, $logger);
            }
            if ($trackCode === TrackingType::SERIAL && !empty($data['serials'])) {
                $this->addSerials($product, $data['serials'], $request, $logger);
            }

            return $product;
        });

        return redirect('/products')->with('success', "Product {$product->code} updated.");
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Product $product, AuditLogger $logger): RedirectResponse
    {
        $old_product_code = $product->code;
        
        $product = DB::transaction(function () use ($request, $product, $logger) {
            $product->delete();

            $logger->record(
                $request->user(),
                AuditAction::ProductRemoved,
                "Archived product {$product->code} - {$product->description}.",
                'products',
                $product->id,
            );
        });

        return back()->with('success', "Product {$old_product_code} deactivated.");
    }

    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function search(Request $request): JsonResponse
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
        ]);
        $search = trim($data['q'] ?? '');

        if (mb_strlen($search) < 2) {
            return response()->json(['data' => []]);
        }

        $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search);
        $products = Product::query()
            ->select(['id', 'code', 'description', 'unit_id', 'tracking_type_id', 'requires_expiry'])
            ->with(['unit:id,name', 'trackingType:id,code,name'])
            ->whereRaw("(code LIKE ? ESCAPE '!' OR description LIKE ? ESCAPE '!')", [
                "%{$escaped}%", "%{$escaped}%",
            ])
            ->orderByRaw("CASE WHEN code = ? THEN 0 WHEN code LIKE ? ESCAPE '!' THEN 1 ELSE 2 END", [
                $search, "{$escaped}%",
            ])
            ->orderBy('description')
            ->orderBy('id')
            ->limit(10)
            ->get();

        return response()->json(['data' => $products]);
    }

    public function restore(Request $request, Product $product, AuditLogger $logger): RedirectResponse
    {
        if (!$product->trashed()) {
            throw ValidationException::withMessages([
                'operation' => 'This product is already active.',
            ]);
        }

        $product->load(['category', 'unit', 'trackingType']);

        if (!$product->category || $product->category->trashed()) {
            throw ValidationException::withMessages([
                'operation' => 'Cannot activate a product with an unavailable category.',
            ]);
        }

        if (!$product->unit || $product->unit->trashed()) {
            throw ValidationException::withMessages([
                'operation' => 'Cannot activate a product with an unavailable unit.',
            ]);
        }

        if (!in_array($product->trackingType?->code, [TrackingType::LOT, TrackingType::SERIAL], true)) {
            throw ValidationException::withMessages([
                'operation' => 'Cannot activate a product with an invalid tracking type.',
            ]);
        }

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

        return back()->with('success', "Product {$product->code} activated.");
    }

    private function addLots(Product $product, array $lots, Request $request, AuditLogger $logger): void 
    {
        foreach ($lots as $index => $data) {
            if ($product->requires_expiry && empty($data['expiry_date'])) {
                throw ValidationException::withMessages([
                    "lots.{$index}.expiry_date" => 'Expiration date is required.',
                ]);
            }

            if ($product->lots()->withTrashed()
                ->where('lot_number', $data['lot_number'])
                ->where('expiry_date', $data['expiry_date'] ?? null)
                ->exists()
            ) {
                throw ValidationException::withMessages([
                    "lots.{$index}.lot_number" => 'This lot number and expiry bucket already exist for the product.',
                ]);
            }

            $lot = $product->lots()->create([
                'lot_number' => $data['lot_number'],
                'expiry_date' => $data['expiry_date'] ?? null,
            ]);

            $logger->record(
                $request->user(),
                AuditAction::LotCreated,
                "Created lot {$lot->lot_number} for product {$product->code}.",
                'lots',
                $lot->id,
            );
        }
    }

    private function addSerials(Product $product, array $serials, Request $request, AuditLogger $logger): void 
    {
        foreach ($serials as $index => $data) {
            if ($product->serials()->withTrashed()
                ->where('serial_number', $data['serial_number'])
                ->exists()
            ) {
                throw ValidationException::withMessages([
                    "serials.{$index}.serial_number" => 'This serial already exists for the product.',
                ]);
            }

            $serial = $product->serials()->create([
                'serial_number' => $data['serial_number'],
                // 'lot_id' => null,
            ]);

            $logger->record(
                $request->user(),
                AuditAction::SerialCreated,
                "Created serial {$serial->serial_number} for product {$product->code}.",
                'serials',
                $serial->id,
            );
        }
    }
}
