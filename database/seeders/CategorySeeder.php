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
            'Airway Management',
            'Ancillary',
            'ANES / RESP',
            'Computer Peripherals',
            'Critical Care',
            'Equipment',
            'Furniture and Fixtures',
            'Gastroenterology',
            'General Nursing',
            'IV Therapy',
            'Laboratory and Diagnostic',
            'Operating Room',
            'OR/DR',
            'Others',
            'Primary Care',
            'Printing Materials',
            'Surgery',
            'Urology',
            'Wound Management',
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
