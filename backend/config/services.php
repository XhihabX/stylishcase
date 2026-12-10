<?php

return [

    'steadfast' => [
        'api_key'        => env('STEADFAST_API_KEY'),
        'secret_key'     => env('STEADFAST_SECRET_KEY'),
        'base_url'       => env('STEADFAST_BASE_URL'),
        'webhook_secret' => env('STEADFAST_WEBHOOK_SECRET', env('STEADFAST_SECRET_KEY')),
    ],

    'bdcourier' => [
        'api_key'  => env('BDCOURIER_API_KEY'),
        'base_url' => env('BDCOURIER_BASE_URL', 'https://api.bdcourier.com'),
    ],

    'facebook' => [
        'pixel_id'        => env('FACEBOOK_PIXEL_ID'),
        'capi_token'      => env('FACEBOOK_CAPI_TOKEN'),
        'test_event_code' => env('FACEBOOK_TEST_EVENT_CODE'),
    ],

    'sentry' => [
        'dsn' => env('SENTRY_LARAVEL_DSN'),
    ],

    'system' => [
        'migrate_key' => env('SYSTEM_MIGRATE_KEY'),
    ],

];
