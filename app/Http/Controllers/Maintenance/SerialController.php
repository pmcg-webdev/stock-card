<?php

namespace App\Http\Controllers\Maintenance;

use App\Models\Product;
use App\Models\Serial;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SerialController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, Product $product)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'in_stock' => ['nullable', 'boolean'],
            'has_lot' => ['nullable', 'boolean'],
            'status' => [
                'nullable',
                Rule::in(['active', 'retired', 'all']),
            ],
        ]);

        $query = $product->serials()->withSum('stockBalances as quantity', 'quantity');

        match ($filters['status'] ?? 'active') {
            'active'  => $query,
            'retired' => $query->onlyTrashed(),
            'all'    => $query->withTrashed(),
        };

        if (filled($filters['search'] ?? null)) {
            $search = trim($filters['search']);

            $query->where('serial_number', 'like', "%{$search}%");
        }

        if (isset($filters['in_stock'])) {
            (bool) $filters['in_stock']
                ? $query->whereHas('stockBalances', fn ($positions) => $positions->where('quantity', '>', 0))
                : $query->whereDoesntHave('stockBalances', fn ($positions) => $positions->where('quantity', '>', 0));
        }

        if (isset($filters['has_lot'])) {
            (bool) $filters['has_lot']
                ? $query->whereHas('stockBalances', fn ($positions) => $positions->whereNotNull('lot_id'))
                : $query->whereDoesntHave('stockBalances', fn ($positions) => $positions->whereNotNull('lot_id'));
        }

        return response()->json(
            $query->orderBy('serial_number')
                ->orderBy('id')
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
    public function show(Serial $serial)
    {
        return response()->json(
            $serial->load([
                'product.category',
                'product.unit',
                'product.trackingType',
                'stockBalances.lot',
            ])->loadSum('stockBalances as quantity', 'quantity')
        );
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Serial $serial)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Serial $serial)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Serial $serial)
    {
        //
    }
}
