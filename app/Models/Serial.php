<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Serial extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'product_id',
        // 'lot_id',
        'serial_number',
    ];


    // Relationships
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    // public function lot(): BelongsTo
    // {
    //     return $this->belongsTo(Lot::class)->withTrashed();
    // }

    public function stockBalances(): HasMany
    {
        return $this->hasMany(StockBalance::class);
    }
}
