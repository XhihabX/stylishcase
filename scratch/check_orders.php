<?php
require __DIR__.'/../backend/vendor/autoload.php';
$app = require_once __DIR__.'/../backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$orders = \App\Models\Order::all();
echo "Total Orders: " . $orders->count() . "\n";
echo "Total Grand Total: " . $orders->sum('grand_total') . "\n";
echo "Cancelled Orders: " . \App\Models\Order::where('status', 'cancelled')->count() . "\n";
foreach($orders as $o) {
    echo "Order: {$o->id}, Status: {$o->status}, Created: {$o->created_at}, Channel: {$o->channel}\n";
}
