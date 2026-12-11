<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon|null $expiration_date
 */
class Lot extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'product_id',
        'lot_number',
        'expiration_date',
    ];

    protected $attributes = [
        'quantity_on_hand' => 0,
    ];

    protected function casts(): array
    {
        return [
            'expiration_date' => 'date:Y-m-d',
            'quantity_on_hand' => 'integer',
        ];
    }

    // Relationships
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function serials(): HasMany
    {
        return $this->hasMany(Serial::class);
    }
}
