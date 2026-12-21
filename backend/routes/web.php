<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'success'   => true,
        'message'   => 'Stylish Case BD — E-commerce API Backend Engine is Live',
        'status'    => 'online',
        'version'   => '1.0.0',
        'endpoints' => [
            'health'     => url('/api/v1/health'),
            'categories' => url('/api/v1/storefront/categories'),
            'config'     => url('/api/v1/storefront/config'),
            'login'      => url('/api/v1/auth/admin/login'),
        ],
    ]);
});

Route::get('/storage/{path}', function ($path) {
    if (str_contains($path, '..') || str_contains($path, "\0")) {
        abort(404);
    }

    $cleanPath = str_replace(['/', '\\'], DIRECTORY_SEPARATOR, ltrim($path, '/\\'));

    $candidateDirs = [
        storage_path('app/public'),
        public_path('storage'),
        base_path('../public_html/storage'),
        base_path('public/storage'),
    ];

    foreach ($candidateDirs as $dir) {
        $realBase = realpath($dir);
        if (!$realBase || !is_dir($realBase)) {
            continue;
        }
        $realTarget = realpath($realBase . DIRECTORY_SEPARATOR . $cleanPath);
        if (
            $realTarget &&
            str_starts_with($realTarget, $realBase . DIRECTORY_SEPARATOR) &&
            is_file($realTarget)
        ) {
            return response()->file($realTarget);
        }
    }

    // Graceful fallback for missing product images: clean Stylish Case BD phone case SVG
    $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">
  <defs>
    <linearGradient id="casebg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="50%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#000000"/>
    </linearGradient>
  </defs>
  <rect width="400" height="500" fill="#0c0a09"/>
  <circle cx="200" cy="220" r="140" fill="#1c1917" opacity="0.8"/>
  <g transform="translate(110, 60)">
    <rect x="0" y="0" width="180" height="320" rx="36" fill="url(#casebg)" stroke="#27272a" stroke-width="4"/>
    <rect x="18" y="20" width="60" height="65" rx="16" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <circle cx="36" cy="38" r="10" fill="#09090b" stroke="#52525b" stroke-width="2"/>
    <circle cx="36" cy="67" r="10" fill="#09090b" stroke="#52525b" stroke-width="2"/>
    <circle cx="60" cy="52" r="7" fill="#09090b" stroke="#52525b" stroke-width="2"/>
    <circle cx="62" cy="33" r="3" fill="#fbbf24"/>
    <circle cx="90" cy="180" r="42" fill="none" stroke="#3f3f46" stroke-width="3" stroke-dasharray="4 2"/>
    <rect x="87" y="226" width="6" height="18" rx="3" fill="#3f3f46"/>
  </g>
  <rect x="70" y="420" width="260" height="34" rx="17" fill="#1c1917" stroke="#3f3f46" stroke-width="1"/>
  <text x="200" y="442" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="900" fill="#fbbf24" text-anchor="middle" letter-spacing="2">STYLISH CASE BD</text>
  <text x="200" y="475" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#a1a1aa" text-anchor="middle">Premium Mobile Accessories</text>
</svg>
SVG;

    return response($svg, 200, [
        'Content-Type'                => 'image/svg+xml',
        'Cache-Control'               => 'public, max-age=86400',
        'Access-Control-Allow-Origin' => '*',
    ]);
})->where('path', '.*');
