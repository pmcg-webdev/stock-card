<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            'AIRWAY MANAGEMENT',
            'ANCILLARY',
            'ANES / RESP',
            'COMPUTER PERIPHERALS',
            'CRITICAL CARE',
            'EQUIPMENT',
            'FURNITURE AND FIXTURES',
            'GASTROENTEROLOGY',
            'GENERAL NURSING',
            'IV THERAPY',
            'LABORATORY AND DIAGNOSTIC',
            'OPERATING ROOM',
            'OR/DR',
            'OTHERS',
            'PRIMARY CARE',
            'PRINTING MATERIALS',
            'SURGERY',
            'UROLOGY',
            'WOUND MANAGEMENT',
        ];

        foreach ($categories as $name) {
            Category::withTrashed()->firstOrCreate([
                'name' => $name,
            ]);
        }
    }
}
