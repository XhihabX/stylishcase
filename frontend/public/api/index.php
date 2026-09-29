<?php
/**
 * Mirfashion (UICS) — Single-Domain cPanel API Forwarder
 * 
 * Routes all incoming requests to https://mirfashion.shop/api/v1/*
 * directly into the Laravel engine located at /home/username/mirfashion/public/index.php
 */

// Override SCRIPT_NAME to prevent Symfony Request::getPathInfo() from stripping /api prefix from the request URI
$_SERVER['SCRIPT_NAME'] = '/index.php';

// Load PHP 8.1 & cPanel compatibility polyfills
$compatPaths = [
    __DIR__ . '/../../mirfashion/bootstrap/php81_compat.php',
    __DIR__ . '/../../backend/bootstrap/php81_compat.php',
    dirname(__DIR__, 2) . '/mirfashion/bootstrap/php81_compat.php',
];
foreach ($compatPaths as $compatPath) {
    if (file_exists($compatPath)) {
        require_once $compatPath;
        break;
    }
}

// Auto-sanitize NULL bytes in .env file if saved with UTF-16 or null byte corruption
$envPaths = [
    __DIR__ . '/../../mirfashion/.env',
    __DIR__ . '/../../backend/.env',
    dirname(__DIR__, 2) . '/mirfashion/.env',
];
foreach ($envPaths as $envPath) {
    if (file_exists($envPath)) {
        $envContent = file_get_contents($envPath);
        if (str_contains($envContent, "\0")) {
            file_put_contents($envPath, str_replace("\0", "", $envContent));
        }
    }
}

$laravelPublicIndex = __DIR__ . '/../../mirfashion/public/index.php';

if (file_exists($laravelPublicIndex)) {
    require $laravelPublicIndex;
} else {
    // Fallback search for alternative directory names
    $possiblePaths = [
        __DIR__ . '/../../backend/public/index.php',
        dirname(__DIR__, 2) . '/mirfashion/public/index.php',
        dirname(__DIR__, 2) . '/backend/public/index.php',
    ];

    $found = false;
    foreach ($possiblePaths as $path) {
        if (file_exists($path)) {
            require $path;
            $found = true;
            break;
        }
    }

    if (!$found) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => false,
            'error'   => 'Backend engine index.php not found. Please ensure mirfashion folder exists beside public_html.'
        ]);
    }
}
