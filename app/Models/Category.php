<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Category extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
    ];

    protected $hidden = ['code'];

    protected function name(): Attribute
    {
        return Attribute::make(
            set: function (string $name): array {
                $name = Str::squish($name);

                return [
                    'name' => $name,
                    'code' => Str::upper($name),
                ];
            },
        );
    }

    // Relationships
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
