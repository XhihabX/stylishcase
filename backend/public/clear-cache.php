<?php

use Illuminate\Support\Facades\Artisan;

require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle(
    $request = Illuminate\Http\Request::capture()
);

try {
    Artisan::call('optimize:clear');
    app(\Spatie\Permission\PermissionRegistrar::class)->forgetCachedPermissions();
    echo "<h1>Cache Cleared Successfully!</h1>";
    echo "<p>Laravel cache, route cache, and Spatie permission cache have all been wiped.</p>";
    echo "<p>Please delete this file (public/clear-cache.php) after you see this message.</p>";
} catch (\Exception $e) {
    echo "<h1>Error Clearing Cache</h1>";
    echo "<p>" . $e->getMessage() . "</p>";
}
