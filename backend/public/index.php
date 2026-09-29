<?php

use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Load PHP 8.1 & cPanel compatibility polyfills
if (file_exists(__DIR__ . '/../bootstrap/php81_compat.php')) {
    require_once __DIR__ . '/../bootstrap/php81_compat.php';
}

// Auto-sanitize NULL bytes in .env file if saved with UTF-16 or null byte corruption
$envPath = __DIR__ . '/../.env';
if (file_exists($envPath)) {
    $envContent = file_get_contents($envPath);
    if (str_contains($envContent, "\0")) {
        file_put_contents($envPath, str_replace("\0", "", $envContent));
    }
}

// Auto-sanitize NULL bytes in global arrays to prevent preg_replace null byte exceptions
foreach ([&$_SERVER, &$_ENV, &$_GET, &$_POST, &$_COOKIE] as &$globalArr) {
    foreach ($globalArr as $k => $v) {
        if (is_string($v) && str_contains($v, "\0")) {
            $globalArr[$k] = str_replace("\0", "", $v);
        }
    }
}
unset($globalArr);

// If the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

// Bootstrap Laravel and handle the request...
(require_once __DIR__.'/../bootstrap/app.php')
    ->handleRequest(Request::capture());
