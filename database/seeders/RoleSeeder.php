<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            [
                'code' => Role::ADMIN,
                'name' => 'Administrator',
            ],
            [
                'code' => Role::SUPERVISOR,
                'name' => 'Supervisor',
            ],
            [
                'code' => Role::ENCODER,
                'name' => 'Encoder',
            ],
            [
                'code' => Role::VIEWER,
                'name' => 'Viewer',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['code' => $role['code']],
                ['name' => $role['name']],
            );
        }
    }
}
