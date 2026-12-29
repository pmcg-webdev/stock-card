<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\TrackingType;
use App\Rules\TrackingTypeRules;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StockController extends Controller
{
    public function products(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
        ]);
        $search = trim($validated['q'] ?? '');

        if (mb_strlen($search) < 2) {
            return response()->json(['data' => []]);
        }

        $escapedSearch = $this->escapeLikePattern($search);
        $containsPattern = "%{$escapedSearch}%";
        $startsWithPattern = "{$escapedSearch}%";
        
        $products = Product::query()
            ->select([
                'id', 'code', 'description', 'unit_id', 'tracking_type_id', 'requires_expiry'
            ])
            ->with([
                'unit:id,name', 
                'trackingType:id,code,name'
            ])
            ->withSum('balances as current_stock', 'quantity')
            ->where(function ($query) use ($containsPattern) {
                $query
                    ->whereRaw("code LIKE ? ESCAPE '!'", [$containsPattern])
                    ->orWhereRaw("description LIKE ? ESCAPE '!'", [$containsPattern]);
            })
            ->orderByRaw(
                "CASE
                    WHEN code = ? THEN 0
                    WHEN code LIKE ? ESCAPE '!' THEN 1
                    ELSE 2
                END",
                [$search, $startsWithPattern]
            )
            ->orderBy('description')
            ->orderBy('id')
            ->limit(10)
            ->get();

        return response()->json(['data' => $products]);
    }

    public function entries(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'lot' => ['nullable', ...TrackingTypeRules::NUMBER],
            'serial' => ['nullable', ...TrackingTypeRules::NUMBER],
            'in_stock' => ['sometimes', 'boolean'],
        ]);
        $lotSearch = $validated['lot'] ?? '';
        $serialSearch = $validated['serial'] ?? '';
        $inStock = (bool) ($validated['in_stock'] ?? false);

        $isSerialTracked = $product->trackingType?->code === TrackingType::SERIAL;
        $positiveBalance = fn ($query) => $query->where('quantity', '>', 0);

        $lots = $product->lots()
            ->select([
                'id', 'lot_number', 'expiry_date'
            ])
            ->withSum('balances as current_stock', 'quantity')
            ->when($isSerialTracked, fn ($query) => 
                $query->whereNull('expiry_date')
            )
            ->when($inStock, fn ($query) => 
                $query->whereHas('balances', $positiveBalance)
            )
            ->where('lot_number', 'like', "%{$lotSearch}%")
            ->orderBy('lot_number')
            ->orderBy('id')
            ->limit(20)
            ->get();

        $serials = $product->serials()
            ->select([
                'id', 'serial_number'
            ])
            ->withSum('balances as current_stock', 'quantity')
            ->when($inStock, fn ($query) => 
                $query->whereHas('balances', $positiveBalance)
            )
            ->where('serial_number', 'like', "%{$serialSearch}%")
            ->orderBy('serial_number')
            ->limit(20)
            ->get();

        return response()->json([
            'lots' => $lots,
            'serials' => $serials,
        ]);
    }


    /*
    -------------------------------------------------------------
    Helpers
    -------------------------------------------------------------
    */
    private function escapeLikePattern(string $value): string
    {
        // Special SQL LIKE characters for literal matching.
        return strtr($value, [
            '!' => '!!',
            '%' => '!%',
            '_' => '!_',
        ]);
    } 
}
