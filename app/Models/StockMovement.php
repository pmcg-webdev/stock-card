<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockMovement extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'transaction_id', 
        'balance_id', 
        'quantity',
        'reverses_movement_id',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }


    // Relationships
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(StockTransaction::class, 'transaction_id');
    }

    public function balance(): BelongsTo
    {
        return $this->belongsTo(StockBalance::class);
    }
}
