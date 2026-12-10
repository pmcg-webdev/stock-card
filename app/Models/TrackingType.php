<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TrackingType extends Model
{
    public const LOT = 'LOT';
    public const SERIAL = 'SERIAL';
    
    public $timestamps = false;
    protected $fillable = [
        'code',
        'name',
    ];
}
