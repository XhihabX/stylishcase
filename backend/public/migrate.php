<?php
define('LARAVEL_START', microtime(true));

require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;

header('Content-Type: text/plain');

echo "==================================================\n";
echo "=== MIRFASHION WEB MIGRATION & AUTO-PATCH RUNNER ===\n";
echo "==================================================\n\n";

try {
    // 1. Auto-patch critical schema columns
    echo "[1/3] Checking & auto-patching missing database columns...\n";
    
    if (!Schema::hasColumn('users', 'failed_login_attempts')) {
        Schema::table('users', function ($table) {
            $table->unsignedInteger('failed_login_attempts')->default(0)->nullable();
        });
        echo "  -> Added missing column 'failed_login_attempts' to users table\n";
    }

    if (!Schema::hasColumn('users', 'locked_until')) {
        Schema::table('users', function ($table) {
            $table->timestamp('locked_until')->nullable();
        });
        echo "  -> Added missing column 'locked_until' to users table\n";
    }

    if (!Schema::hasColumn('users', 'last_login_at')) {
        Schema::table('users', function ($table) {
            $table->timestamp('last_login_at')->nullable();
        });
        echo "  -> Added missing column 'last_login_at' to users table\n";
    }

    if (!Schema::hasColumn('products', 'size_guide')) {
        Schema::table('products', function ($table) {
            $table->json('size_guide')->nullable();
        });
        echo "  -> Added missing column 'size_guide' to products table\n";
    }

    echo "  -> Schema check complete.\n\n";

    // 2. Run Artisan migrations
    echo "[2/3] Running pending database migrations...\n";
    Artisan::call('migrate', ['--force' => true]);
    echo Artisan::output();

    // 3. Clear Caches
    echo "[3/3] Clearing configuration & application cache...\n";
    Artisan::call('config:clear');
    Artisan::call('cache:clear');
    echo "  -> Cache cleared successfully.\n\n";

    echo "==================================================\n";
    echo "✅ SUCCESS: All database migrations & schema patches applied!\n";
    echo "==================================================\n";

} catch (\Throwable $e) {
    echo "\n❌ ERROR: " . $e->getMessage() . "\n";
}
