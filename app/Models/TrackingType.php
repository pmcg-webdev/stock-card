<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TrackingType extends Model
{
    public const LOT = 'LOT';
    public const SERIAL = 'SERIAL';
    
    public $timestamps = false;
    protected $fillable = [
        'code',
        'name',
    ];

    // Relationships
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
