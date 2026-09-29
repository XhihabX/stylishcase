<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | The Next.js static frontend is served from a different origin than the
    | Laravel API (subdomain split). This config allows the frontend domain
    | to call the API.
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter([
        env('FRONTEND_URL', 'https://mirfashion.shop'),
        env('ADMIN_URL', 'https://mirfashion.shop'),
        'https://mirfashion.shop',
        'https://www.mirfashion.shop',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ])),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 86400, // Cache preflight for 24 hours — stops double-request on login

    'supports_credentials' => false, // false for token-based auth

];
