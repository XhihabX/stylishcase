<?php
// Ensure this script doesn't timeout
set_time_limit(0);

// Boot Laravel
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle(
    $request = Illuminate\Http\Request::capture()
);

try {
    // Run the migration command
    \Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
    $output = \Illuminate\Support\Facades\Artisan::output();
    
    echo "<h1>Migration Successful</h1>";
    echo "<pre>" . htmlentities($output) . "</pre>";
} catch (\Exception $e) {
    echo "<h1>Migration Failed</h1>";
    echo "<pre>" . htmlentities($e->getMessage()) . "</pre>";
}

// Clean up
$kernel->terminate($request, $response);
