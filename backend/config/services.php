<?php

return [

    'steadfast' => [
        'api_key'        => env('STEADFAST_API_KEY'),
        'secret_key'     => env('STEADFAST_SECRET_KEY'),
        'webhook_secret' => env('STEADFAST_WEBHOOK_SECRET', env('STEADFAST_SECRET_KEY')),
    ],

];
