<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StockBalance extends Model
{
    protected $fillable = [
        'product_id', 
        'lot_id', 
        'serial_id'
    ];

    protected $hidden = ['lot_key', 'serial_key'];

    protected $attributes = [
        'quantity' => 0
    ];

    protected function casts(): array
    {
        return [
            'product_id' => 'integer',
            'lot_id' => 'integer',
            'serial_id' => 'integer',
            'quantity' => 'integer',
        ];
    }


    // Relationships
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(Lot::class)->withTrashed();
    }

    public function serial(): BelongsTo
    {
        return $this->belongsTo(Serial::class)->withTrashed();
    }

    public function movements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }
}
