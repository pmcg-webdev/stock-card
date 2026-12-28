<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'code',
        'description',
        'category_id',
        'unit_id',
        'tracking_type_id',
        'requires_expiry',
    ];

    protected function casts(): array
    {
        return [
            'requires_expiry' => 'boolean',
        ];
    }

    // Relationships
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class)->withTrashed();
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class)->withTrashed();
    }

    public function trackingType(): BelongsTo
    {
        return $this->belongsTo(TrackingType::class);
    }

    public function lots(): HasMany
    {
        return $this->hasMany(Lot::class);
    }

    public function serials(): HasMany
    {
        return $this->hasMany(Serial::class);
    }


    public function balances(): HasMany
    {
        return $this->hasMany(StockBalance::class);
    }
}
