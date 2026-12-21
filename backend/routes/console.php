<?php

// Empty console routes file required by bootstrap/app.php
use Illuminate\Support\Facades\Schedule;

// Schedule: queue worker (runs every minute via cPanel Cron)
// cPanel Cron command: php /path/to/backend/artisan schedule:run
Schedule::command('queue:work --stop-when-empty --max-time=50 --tries=3')->everyMinute()->withoutOverlapping();
Schedule::command('stock:check-low-levels')->hourly()->withoutOverlapping();
Schedule::command('courier:sync-status')->everyFifteenMinutes()->withoutOverlapping();
Schedule::command('backup:run-daily')->dailyAt('02:00')->withoutOverlapping();
Schedule::command('stylishcase:purge-recycle-bin')->dailyAt('04:00')->withoutOverlapping();

// Weekly log cleanup to prevent laravel.log from overflowing disk space
Schedule::call(function () {
    $logFile = storage_path('logs/laravel.log');
    if (file_exists($logFile) && filesize($logFile) > 50 * 1024 * 1024) {
        $archiveName = storage_path('logs/laravel-' . date('Y-m-d') . '.log');
        rename($logFile, $archiveName);
        $files = glob(storage_path('logs/laravel-*.log'));
        foreach ($files as $file) {
            if (filemtime($file) < strtotime('-30 days')) {
                @unlink($file);
            }
        }
    }
})->daily()->at('03:00');
