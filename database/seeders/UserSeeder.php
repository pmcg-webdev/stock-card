<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Initial administrator
        $this->createUser(
            name: config('stockcard.admin.name'),
            email: config('stockcard.admin.email'),
            password: config('stockcard.admin.password'),
            roleCode: Role::ADMIN,
        );

        // Temporary development accounts
        if (
            app()->environment('local', 'testing')
            && config('stockcard.development.seed_users')
        ) {
            $this->createUser(
                name: 'Supervisor User',
                email: 'supervisor@stockcard.com',
                password: config('stockcard.auth.default'),
                roleCode: Role::SUPERVISOR,
            );

            $this->createUser(
                name: 'Encoder User',
                email: 'encoder@stockcard.com',
                password: config('stockcard.auth.default'),
                roleCode: Role::ENCODER,
            );

            $this->createUser(
                name: 'Viewer User',
                email: 'viewer@stockcard.com',
                password: config('stockcard.auth.default'),
                roleCode: Role::VIEWER,
            );
        }
    }

    private function createUser(
        string $name,
        string $email,
        string $password,
        string $roleCode,
    ): void {
        if (blank($email) || blank($password)) {
            $this->command->warn(
                "> Skipping {$roleCode}: Email or password not configured in the env."
            );
            return;
        }

        $role = Role::where('code', $roleCode)->firstOrFail();

        User::withTrashed()->firstOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => $password,
                'role_id' => $role->id,
            ]
        );
    }
}
