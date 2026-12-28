<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property Carbon|null $transaction_at, posted_at
 */
class StockTransaction extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'entry_type', 
        'entry_purpose', 
        'reference',
        'remarks',
        'actor_id',
        'transaction_at',
        'posted_at',
        'posting_key',
    ];

    protected function casts(): array
    {
        return [
            'transaction_at' => 'datetime',
            'posted_at' => 'datetime',
        ];
    }


    // Relationships
    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responsible_user_id');
    }

    public function movements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'transaction_id');
    }
}
