<?php
/**
 * FIX SCRIPT v2 - Handles ALL broken URL formats:
 *  - "https://api.mirfashion.shop/storage/products/img.jpg" → "products/img.jpg"
 *  - "/storage/products/img.jpg"                           → "products/img.jpg"
 *  - "products/img.jpg"                                    → already OK
 *
 * Upload to: backend/public/fix_images.php
 * Visit:     https://portal.mirfashion.mirhost.xyz/fix_images.php
 * DELETE after running!
 */

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

echo "<pre style='font-family:monospace; padding:20px;'>";
echo "=== Mirfashion Image URL Fix Script v2 ===\n\n";

$images = DB::table('product_images')->get();
$fixed = 0;
$already_ok = 0;

foreach ($images as $image) {
    $url = $image->url ?? '';

    if (empty($url)) {
        echo "  [SKIP - empty] ID {$image->id}\n";
        continue;
    }

    // Normalize: get just the bare relative path "products/filename.ext"
    $relative = $url;

    // Case 1: Full URL e.g. "https://api.mirfashion.shop/storage/products/img.jpg"
    if (str_starts_with($url, 'http')) {
        $parsed = parse_url($url);
        $relative = ltrim($parsed['path'] ?? '', '/');
        // Strip "storage/" prefix if present
        $relative = preg_replace('#^storage/#', '', $relative);
    }
    // Case 2: Path starting with "/storage/" e.g. "/storage/products/img.jpg"
    elseif (str_starts_with($url, '/storage/')) {
        $relative = substr($url, strlen('/storage/'));
    }
    // Case 3: Path starting with "/" e.g. "/products/img.jpg"
    elseif (str_starts_with($url, '/')) {
        $relative = ltrim($url, '/');
    }
    // Case 4: Already correct "products/img.jpg" — no change needed
    // $relative is already = $url

    if ($relative === $url) {
        $already_ok++;
        echo "  [OK] ID {$image->id}: {$url}\n";
        continue;
    }

    DB::table('product_images')
        ->where('id', $image->id)
        ->update(['url' => $relative]);

    echo "  [FIXED] ID {$image->id}:\n";
    echo "          was: '{$url}'\n";
    echo "          now: '{$relative}'\n\n";
    $fixed++;
}

echo "\n=== Summary ===\n";
echo "Fixed:           {$fixed}\n";
echo "Already correct: {$already_ok}\n";
echo "\n>>> DELETE THIS FILE FROM YOUR SERVER NOW! <<<\n";
echo "</pre>";
