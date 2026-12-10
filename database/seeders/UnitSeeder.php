<?php

namespace Database\Seeders;

use App\Enums\AuditAction;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use App\Services\AuditLogger;
use DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(AuditLogger $logger): void
    {
        $adminEmail = config('stockcard.admin.email');

        if (blank($adminEmail)) {
            $this->command?->warn('> Unit seeding skipped: ADMIN_EMAIL is not configured.');
            return;
        }

        $admin = User::where('email', $adminEmail)
            ->whereHas('role', fn ($query) => $query->where('code', Role::ADMIN))
            ->first();

        if (! $admin) {
            $this->command?->warn('> Unit seeding skipped: Configured active administrator not found.');
            return;
        }
    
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

        DB::transaction(function () use ($units, $admin, $logger) {
            foreach ($units as $name) {
                $unit = Unit::withTrashed()->firstOrCreate([
                    'name' => $name,
                ]);

                if ($unit->wasRecentlyCreated) {
                    $logger->record(
                        $admin,
                        AuditAction::UnitCreated,
                        "Created unit {$unit->name} through initial database seeding.",
                        'units',
                        $unit->id,
                    );
                }
            }
        });
    }
}
