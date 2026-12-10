<?php

namespace Database\Seeders;

use App\Models\TrackingType;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TrackingTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach ([
            TrackingType::LOT => 'Track by Lot',
            TrackingType::SERIAL => 'Track by Serial',
        ] as $code => $name) {
            TrackingType::updateOrCreate(
                ['code' => $code],
                ['name' => $name],
            );
        }
    }
}
