<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    public const ADMIN = 'ADMIN';
    public const SUPERVISOR = 'SUPERVISOR';
    public const ENCODER = 'ENCODER';
    public const VIEWER = 'VIEWER';

    protected $fillable = [
        'code',
        'name',
    ];


    // Relationships
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}

