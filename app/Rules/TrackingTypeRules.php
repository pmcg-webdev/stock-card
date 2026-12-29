<?php

namespace App\Rules;

final class TrackingTypeRules
{
    public const NUMBER = ['string', 'max:60'];

    public const EXPIRY_DATE = [
        'nullable',
        'date_format:Y-m-d',
        'after:1000-01-01',
    ];
}
