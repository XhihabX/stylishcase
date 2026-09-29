<?php

namespace Database\Seeders;

use App\Models\Location;
use Illuminate\Database\Seeder;

class LocationSeeder extends Seeder
{
    public function run(): void
    {
        Location::firstOrCreate(
            ['is_default' => true],
            [
                'name'      => 'Main Store',
                'type'      => 'both',
                'address'   => 'Dhaka, Bangladesh',
                'is_active' => true,
            ]
        );

        $this->command->info('✓ Seeded default location.');
    }
}
