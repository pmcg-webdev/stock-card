<?php

namespace Database\Seeders;

use App\Enums\AuditAction;
use App\Models\Category;
use App\Models\Role;
use App\Models\User;
use App\Services\AuditLogger;
use DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(AuditLogger $logger): void
    {
        $adminEmail = config('stockcard.admin.email');

        if (blank($adminEmail)) {
            $this->command?->warn('> Category seeding skipped: ADMIN_EMAIL is not configured.');
            return;
        }

        $admin = User::where('email', $adminEmail)
            ->whereHas('role', fn ($query) => $query->where('code', Role::ADMIN))
            ->first();

        if (!$admin) {
            $this->command?->warn('> Category seeding skipped: Configured active administrator not found.');
            return;
        }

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

        DB::transaction(function () use ($categories, $admin, $logger) {
            foreach ($categories as $name) {
                $category = Category::withTrashed()->firstOrCreate([
                    'name' => $name,
                ]);

                if ($category->wasRecentlyCreated) {
                    $logger->record(
                        $admin,
                        AuditAction::CategoryCreated,
                        "Created category {$category->name} through initial database seeding.",
                        'categories',
                        $category->id,
                    );
                }
            }
        });
    }
}
