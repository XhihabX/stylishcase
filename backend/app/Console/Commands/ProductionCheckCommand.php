<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class ProductionCheckCommand extends Command
{
    protected $signature   = 'stylishcase:production-check';
    protected $description = 'Verify Stylish Case BD backend is ready for production deployment';

    public function handle(): void
    {
        $this->info('Stylish Case BD Production Readiness Check');
        $this->line(str_repeat('─', 50));

        $issues = [];

        // Security checks
        if (config('app.debug') === true) {
            $issues[] = '❌ APP_DEBUG is true — set to false for production';
        } else {
            $this->line('✅ APP_DEBUG is false');
        }

        if (config('app.env') !== 'production') {
            $issues[] = '⚠️  APP_ENV is not "production" — currently: ' . config('app.env');
        } else {
            $this->line('✅ APP_ENV is production');
        }

        if (config('app.key') === '') {
            $issues[] = '❌ APP_KEY is not set — run php artisan key:generate';
        } else {
            $this->line('✅ APP_KEY is set');
        }

        if (config('app.url') === 'http://localhost') {
            $issues[] = '⚠️  APP_URL is still localhost — set to production URL';
        } else {
            $this->line('✅ APP_URL: ' . config('app.url'));
        }

        // Database check
        try {
            DB::select('SELECT 1');
            $this->line('✅ Database connection working');
        } catch (\Throwable $e) {
            $issues[] = '❌ Database connection failed: ' . $e->getMessage();
        }

        // Cache check
        try {
            Cache::put('prod_check', true, 10);
            $this->line('✅ Cache working (driver: ' . config('cache.default') . ')');
        } catch (\Throwable $e) {
            $issues[] = '❌ Cache failed: ' . $e->getMessage();
        }

        // Storage check
        try {
            Storage::disk('local')->put('prod_check.txt', 'ok');
            Storage::disk('local')->delete('prod_check.txt');
            $this->line('✅ Storage working');
        } catch (\Throwable $e) {
            $issues[] = '❌ Storage failed: ' . $e->getMessage();
        }

        // Security & webhook tokens
        if (empty(config('services.steadfast.webhook_secret'))) {
            $issues[] = '⚠️  STEADFAST_WEBHOOK_SECRET not set — Steadfast webhooks will be rejected in production';
        } else {
            $this->line('✅ STEADFAST_WEBHOOK_SECRET configured');
        }

        if (empty(config('services.system.migrate_key'))) {
            $issues[] = '⚠️  SYSTEM_MIGRATE_KEY not set — /api/v1/system/migrate key auth disabled';
        } else {
            $this->line('✅ SYSTEM_MIGRATE_KEY configured');
        }

        // Sentry check
        if (empty(config('services.sentry.dsn'))) {
            $issues[] = '⚠️  SENTRY_LARAVEL_DSN not set — no error tracking';
        } else {
            $this->line('✅ Sentry configured');
        }

        // Summary
        $this->line(str_repeat('─', 50));

        if (empty($issues)) {
            $this->info('✅ ALL CHECKS PASSED — Ready for production deployment');
        } else {
            $this->warn('Issues found:');
            foreach ($issues as $issue) {
                $this->line('  ' . $issue);
            }
            $this->error('Fix the above issues before going live.');
        }
    }
}
