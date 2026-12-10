<?php
/**
 * Stylish Case BD — Single-Domain cPanel Storage Media Bridge
 *
 * Streams uploaded product/brand media from /home/username/stylishcase/storage/app/public/
 * when requested via https://yourdomain.com/storage/{path}, with strict realpath() sandboxing.
 * Works on any domain with zero terminal/SSH symlink setup required.
 */

$requestUri = $_SERVER['REQUEST_URI'] ?? '';
$pathOnly = parse_url($requestUri, PHP_URL_PATH) ?: '';
$prefix = '/storage/';

if (str_starts_with($pathOnly, $prefix)) {
    $relativePath = rawurldecode(substr($pathOnly, strlen($prefix)));
} else {
    $relativePath = ltrim(rawurldecode($pathOnly), '/');
}

// Block directory traversal and null bytes
if ($relativePath === '' || str_contains($relativePath, '..') || str_contains($relativePath, "\0")) {
    http_response_code(404);
    exit;
}

$cleanPath = str_replace(['/', '\\'], DIRECTORY_SEPARATOR, ltrim($relativePath, '/\\'));

$candidateDirs = [
    __DIR__ . '/../../stylishcase/storage/app/public',
    __DIR__ . '/../../backend/storage/app/public',
    dirname(__DIR__, 2) . '/stylishcase/storage/app/public',
    dirname(__DIR__, 2) . '/backend/storage/app/public',
];

$allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif', 'ico', 'pdf'];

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
        $ext = strtolower(pathinfo($realTarget, PATHINFO_EXTENSION));
        if (!in_array($ext, $allowedExtensions, true)) {
            http_response_code(403);
            exit;
        }

        $mimeTypes = [
            'jpg'  => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png'  => 'image/png',
            'webp' => 'image/webp',
            'gif'  => 'image/gif',
            'svg'  => 'image/svg+xml',
            'avif' => 'image/avif',
            'ico'  => 'image/x-icon',
            'pdf'  => 'application/pdf',
        ];

        header('Content-Type: ' . ($mimeTypes[$ext] ?? 'application/octet-stream'));
        header('Content-Length: ' . filesize($realTarget));
        header('Cache-Control: public, max-age=2592000');
        header('X-Content-Type-Options: nosniff');
        header('Cross-Origin-Resource-Policy: same-site');
        if ($ext === 'svg') {
            header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox");
        }
        readfile($realTarget);
        exit;
    }
}

// Graceful Stylish Case BD SVG fallback if media file does not exist
header('Content-Type: image/svg+xml');
header('Cache-Control: public, max-age=3600');
echo <<<SVG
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
