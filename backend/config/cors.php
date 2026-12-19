<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Domain-agnostic CORS configuration for Stylish Case BD.
    | Automatically allows FRONTEND_URL, ADMIN_URL, and APP_URL from .env.
    | Localhost origins are included only outside production.
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => array_values(array_unique(array_filter(array_merge(
        [
            env('FRONTEND_URL'),
            env('ADMIN_URL'),
            env('APP_URL'),
            'https://stylishcasebd.com',
            'https://www.stylishcasebd.com',
        ],
        env('APP_ENV', 'production') !== 'production'
            ? ['http://localhost:3000', 'http://127.0.0.1:3000']
            : []
    )))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'X-Migration-Key'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => false,

];
