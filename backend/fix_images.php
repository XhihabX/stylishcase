<?php
/**
 * ONE-TIME FIX SCRIPT: Repair broken product image URLs in the database.
 *
 * PROBLEM: Image URLs were stored as "https://api.mirfashion.shop/storage/products/..."
 * but the actual server is at "https://portal.mirfashion.mirhost.xyz".
 *
 * FIX: Strip any existing domain prefix and keep only the relative path (e.g. "products/image.jpg")
 * so the frontend can build the correct URL using its own API base.
 *
 * HOW TO USE:
 * 1. Upload this file to your cPanel public_html or backend root (temporarily)
 * 2. Access it in browser: https://portal.mirfashion.mirhost.xyz/fix_images.php
 * 3. It will update all broken image URLs in the database
 * 4. DELETE this file from the server after running it (security!)
 */

// Bootstrap Laravel
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

echo "<pre>";
echo "=== Mirfashion Image URL Fix Script ===\n\n";

$images = DB::table('product_images')->get();
$fixed = 0;
$skipped = 0;
$already_relative = 0;

foreach ($images as $image) {
    $url = $image->url;
    
    // If it's already a relative path (doesn't start with http), skip it
    if (!str_starts_with($url, 'http')) {
        $already_relative++;
        echo "  [SKIP - already relative] ID {$image->id}: {$url}\n";
        continue;
    }
    
    // Extract relative path from absolute URL
    // Handles: https://api.mirfashion.shop/storage/products/image.jpg
    // Produces: products/image.jpg
    $parsed = parse_url($url);
    $path = $parsed['path'] ?? '';
    
    // Remove /storage/ prefix if present
    $relative = preg_replace('#^/storage/#', '', $path);
    
    if (empty($relative) || $relative === $path) {
        echo "  [WARN - could not parse] ID {$image->id}: {$url}\n";
        $skipped++;
        continue;
    }
    
    // Update the database record
    DB::table('product_images')
        ->where('id', $image->id)
        ->update(['url' => $relative]);
    
    echo "  [FIXED] ID {$image->id}: '{$url}' → '{$relative}'\n";
    $fixed++;
}

echo "\n=== Summary ===\n";
echo "Fixed:            {$fixed}\n";
echo "Already relative: {$already_relative}\n";
echo "Skipped (errors): {$skipped}\n";
echo "\nDONE. DELETE THIS FILE FROM YOUR SERVER NOW!\n";
echo "</pre>";
