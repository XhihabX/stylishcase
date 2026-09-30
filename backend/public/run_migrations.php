<?php
// Standalone Emergency Migration Runner
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

echo "<h1>Migration Runner Started</h1>";
echo "Booting Laravel...<br>";

try {
    require __DIR__.'/../vendor/autoload.php';
    $app = require_once __DIR__.'/../bootstrap/app.php';
    
    $kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
    $kernel->bootstrap();

    echo "Running Migrate Fresh (Quiet Mode)...<br>";
    \Illuminate\Support\Facades\Artisan::call('migrate:fresh', ['--force' => true, '--quiet' => true]);
    echo "<pre>Migration complete!</pre>";
    
    echo "Running Seeders (Quiet Mode)...<br>";
    \Illuminate\Support\Facades\Artisan::call('db:seed', ['--force' => true, '--quiet' => true]);
    echo "<pre>Seeding complete!</pre>";
    
    echo "<h2>SUCCESS! Database is fully built and seeded.</h2>";
} catch (\Throwable $e) {
    echo "<h2>FATAL ERROR:</h2>";
    echo "<pre>" . $e->getMessage() . "\n\n" . $e->getTraceAsString() . "</pre>";
}
