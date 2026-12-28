<?php

namespace App\Http\Controllers\Maintenance;

use App\Models\Lot;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LotController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, Product $product): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'in_stock' => ['nullable', 'boolean'],
            'expires_before' => ['nullable', 'date_format:Y-m-d'],
            'status' => [
                'nullable',
                Rule::in(['active', 'retired', 'all']),
            ],
        ]);

        $query = $product->lots()->withSum('stockBalances as quantity', 'quantity');

        match ($filters['status'] ?? 'active') {
            'active'  => $query,
            'retired' => $query->onlyTrashed(),
            'all'     => $query->withTrashed(),
        };

        if (filled($filters['search'] ?? null)) {
            $search = trim($filters['search']);

            $query->where('lot_number', 'like', "%{$search}%");
        }

        if (isset($filters['in_stock'])) {
            (bool) $filters['in_stock']
                ? $query->whereHas('stockBalances', fn ($positions) => $positions->where('quantity', '>', 0))
                : $query->whereDoesntHave('stockBalances', fn ($positions) => $positions->where('quantity', '>', 0));
        }

        if (isset($filters['expires_before'])) {
            $query->where('expiry_date', '<=', $filters['expires_before']);
        }

        return response()->json(
            $query->orderBy('lot_number')->orderBy('id')
                ->paginate(10)
                ->withQueryString()
        );
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Lot $lot)
    {
        return response()->json(
            $lot->load([
                'product.category',
                'product.unit',
                'product.trackingType',
                'stockBalances.serial',
            ])->loadSum('stockBalances as quantity', 'quantity')
        );
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Lot $lot)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Lot $lot)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Lot $lot)
    {
        //
    }
}
