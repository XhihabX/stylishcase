<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'success'   => true,
        'message'   => 'Mirfashion UICS API Backend Engine is Live',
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

Route::get('/run-migrations', function () {
    try {
        \Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
        return response()->json([
            'success' => true,
            'message' => 'Migrations ran successfully!',
            'output' => \Illuminate\Support\Facades\Artisan::output()
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Migration failed.',
            'error' => $e->getMessage()
        ], 500);
    }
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
        if (!file_exists($dir)) continue;
        $targetPath = $dir . DIRECTORY_SEPARATOR . $cleanPath;
        if (file_exists($targetPath) && is_file($targetPath)) {
            return response()->file($targetPath);
        }
    }

    // Graceful fallback for missing media/product images: return clean SVG placeholder instead of hard 404
    $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F8F7FF"/>
      <stop offset="50%" stop-color="#F1EFFE"/>
      <stop offset="100%" stop-color="#E5E1FD"/>
    </linearGradient>
    <linearGradient id="fabric" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F8F7FD"/>
    </linearGradient>
  </defs>
  <rect width="400" height="500" fill="url(#bg)"/>
  <circle cx="200" cy="180" r="130" fill="#E8E4FD" opacity="0.6"/>
  <g transform="translate(100, 60)">
    <path d="M 40 55 L 100 25 L 160 55 L 175 145 L 155 330 L 45 330 L 25 145 Z" fill="url(#fabric)" stroke="#C7C2F5" stroke-width="2"/>
    <path d="M 40 55 L 8 150 L 36 160 L 55 95 Z" fill="url(#fabric)" stroke="#C7C2F5" stroke-width="2"/>
    <path d="M 160 55 L 192 150 L 164 160 L 145 95 Z" fill="url(#fabric)" stroke="#C7C2F5" stroke-width="2"/>
    <path d="M 80 25 C 80 15, 120 15, 120 25 L 122 42 C 122 48, 78 48, 78 42 Z" fill="#FFFFFF" stroke="#050315" stroke-width="2"/>
    <rect x="96" y="42" width="8" height="110" fill="#FFFFFF" stroke="#C7C2F5" stroke-width="1.5"/>
    <circle cx="100" cy="56" r="2.5" fill="#050315"/>
    <circle cx="100" cy="78" r="2.5" fill="#050315"/>
    <circle cx="100" cy="100" r="2.5" fill="#050315"/>
    <circle cx="100" cy="122" r="2.5" fill="#050315"/>
    <circle cx="100" cy="144" r="2.5" fill="#050315"/>
  </g>
  <rect x="70" y="420" width="260" height="34" rx="17" fill="#050315"/>
  <text x="200" y="442" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="900" fill="#DEDCFF" text-anchor="middle" letter-spacing="2">MIRFASHION EXCLUSIVE</text>
  <text x="200" y="475" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#57547A" text-anchor="middle">Handcrafted Luxury Panjabi</text>
</svg>
SVG;

    return response($svg, 200, [
        'Content-Type'                => 'image/svg+xml',
        'Cache-Control'               => 'public, max-age=86400',
        'Access-Control-Allow-Origin' => '*',
    ]);
})->where('path', '.*');
