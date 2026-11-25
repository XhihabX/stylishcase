<?php
/**
 * Stylish Case 1-Click .env Null-Byte Cleaner
 */

header('Content-Type: text/html; charset=utf-8');

echo "<h2>Stylish Case cPanel .env Sanitizer</h2>";

$possiblePaths = [
    __DIR__ . '/../stylishcase/.env',
    __DIR__ . '/../../stylishcase/.env',
    dirname(__DIR__, 2) . '/stylishcase/.env',
];

$cleaned = false;
foreach ($possiblePaths as $path) {
    if (file_exists($path)) {
        $raw = file_get_contents($path);
        $nullCount = substr_count($raw, "\0");
        if ($nullCount > 0) {
            $clean = str_replace("\0", "", $raw);
            file_put_contents($path, $clean);
            echo "<p style='color:green;'>SUCCESS: Removed {$nullCount} NULL bytes from <b>{$path}</b></p>";
            $cleaned = true;
        } else {
            echo "<p style='color:blue;'>INFO: <b>{$path}</b> is already clean (0 NULL bytes).</p>";
        }
    }
}

if (!$cleaned) {
    echo "<p>No corrupted .env files needed cleaning.</p>";
}

echo "<hr><p><b>Next Step:</b> Try logging in again at <a href='/adminportal/superadmin/login'>Admin Login</a></p>";
