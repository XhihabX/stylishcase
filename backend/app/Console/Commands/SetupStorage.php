<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;

class SetupStorage extends Command
{
    /**
     * Safe replacement for the old /api/v1/setup-images HTTP route.
     *
     * Run this via SSH on the server:
     *   php artisan app:setup-storage --confirm
     *
     * It will run outstanding migrations and create the storage symlink.
     * It deliberately requires --confirm so it cannot be run accidentally.
     */
    protected $signature = 'app:setup-storage {--confirm : Required flag — must be explicitly passed to run}';

    protected $description = 'Run outstanding migrations and create the storage symlink. Must be run via SSH (requires --confirm flag).';

    public function handle(): int
    {
        if (! $this->option('confirm')) {
            $this->error('❌  You must pass --confirm to run this command.');
            $this->line('    Example: php artisan app:setup-storage --confirm');
            return self::FAILURE;
        }

        $this->info('Running outstanding database migrations...');
        Artisan::call('migrate', ['--force' => true]);
        $this->line(Artisan::output());

        $this->info('Creating storage symlink...');
        Artisan::call('storage:link');
        $this->line(Artisan::output());

        $this->info('✅  Setup complete. Storage symlink created and migrations applied.');

        return self::SUCCESS;
    }
}
