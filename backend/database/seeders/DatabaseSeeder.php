<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            PermissionSeeder::class,
            LocationSeeder::class,
            SuperAdminSeeder::class,
            ChartOfAccountsSeeder::class,
        ]);
    }
}
