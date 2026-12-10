<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $units = [
            'BAG',
            'BARREL',
            'BOTTLE',
            'BOX',
            'BUCKET',
            'CASE',
            'CASSETTE',
            'CON',
            'CONT',
            'DOZEN',
            'EACH',
            'FILL',
            'GALLON',
            'KIT',
            'PACK',
            'PAD',
            'PAIL',
            'PAIR',
            'PIECE',
            'RACK',
            'ROLL',
            'SET',
            'TANK',
            'TUBE',
            'UNIT',
        ];

        foreach ($units as $name) {
            Unit::withTrashed()->firstOrCreate([
                'name' => $name,
            ]);
        }
    }
}
