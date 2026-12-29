<?php

namespace App\Services;

use App\Models\Lot;
use App\Models\Product;
use App\Models\Serial;
use App\Models\StockBalance;
use App\Models\StockTransaction;

class StockPostingService
{
    public function resolveBalance(Product $product, ?Lot $lot, ?Serial $serial): StockBalance
    {
        $identity = [
            'product_id' => $product->id,
            'lot_id' => $lot?->id,
            'serial_id' => $serial?->id,
        ];

        $balance = StockBalance::where($identity)->lockForUpdate()->first();

        return $balance ?? StockBalance::create($identity);
    }

    public function recordIncomingMovement(StockTransaction $transaction, StockBalance $balance, int $quantity): void
    {
        $transaction->movements()->create([
            'balance_id' => $balance->id,
            'quantity' => $quantity,
        ]);

        $balance->increment('quantity', $quantity);
    }
}
