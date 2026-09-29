<?php

return [
    'dsn' => env('SENTRY_LARAVEL_DSN'),

    // Capture release name based on git commit or environment
    'release' => env('SENTRY_RELEASE'),

    'environment' => env('APP_ENV', 'production'),

    // Sample rate for error events (1.0 = 100%)
    'sample_rate' => 1.0,

    // Enable performance monitoring if configured
    'traces_sample_rate' => (float) env('SENTRY_TRACES_SAMPLE_RATE', 0.2),

    'breadcrumbs' => [
        'logs' => true,
        'sql_queries' => true,
        'sql_bindings' => false,
        'queue_info' => true,
        'command_info' => true,
    ],
];
