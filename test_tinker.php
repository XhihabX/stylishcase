<?php
require __DIR__.'/backend/vendor/autoload.php';
$app = require_once __DIR__.'/backend/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$controller = new \App\Http\Controllers\API\DashboardController();
$request = \Illuminate\Http\Request::create('/api/v1/dashboard/summary', 'GET', ['period' => 'today']);
$response = $controller->summary($request);
echo json_encode(json_decode($response->getContent()), JSON_PRETTY_PRINT);
