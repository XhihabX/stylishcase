<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => env('SUPER_ADMIN_EMAIL', 'superadmin@stylishcase.com')],
            [
                'name'     => 'Super Admin',
                'password' => Hash::make(env('SUPER_ADMIN_PASSWORD', 'ChangeMe@2026!')),
                'status'   => 'active',
                'email_verified_at' => now(),
            ]
        );

        $admin->assignRole('super_admin');

        $this->command->info('✓ Super Admin created: ' . $admin->email);
        $this->command->warn('  ⚠  Change the password immediately after first login!');
    }
}
