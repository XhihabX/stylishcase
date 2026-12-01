<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Carbon\Carbon;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Order;
use App\Models\Material;
use App\Models\MaterialCategory;
use App\Models\WorkOrder;
use App\Models\Worker;
use App\Models\Expense;
use App\Models\Supplier;
use App\Models\MaterialPurchaseOrder;

class PurgeRecycleBin extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'stylishcase:purge-recycle-bin';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Permanently delete items in the recycle bin that were soft-deleted more than 30 days ago';

    private $models = [
        Product::class,
        ProductCategory::class,
        Order::class,
        Material::class,
        MaterialCategory::class,
        WorkOrder::class,
        Worker::class,
        Expense::class,
        Supplier::class,
        MaterialPurchaseOrder::class,
    ];

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting Auto-Purge for Recycle Bin (older than 30 days)...');
        $thresholdDate = Carbon::now()->subDays(30);

        $totalPurged = 0;

        foreach ($this->models as $modelClass) {
            $items = $modelClass::onlyTrashed()
                ->where('deleted_at', '<', $thresholdDate)
                ->get();

            $count = $items->count();
            if ($count > 0) {
                foreach ($items as $item) {
                    $item->forceDelete();
                }
                $this->info("Purged {$count} items from " . class_basename($modelClass));
                $totalPurged += $count;
            }
        }

        $this->info("Auto-Purge completed. Total items permanently deleted: {$totalPurged}");
    }
}
