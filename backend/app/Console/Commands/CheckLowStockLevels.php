<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\MaterialStockService;
use App\Services\ProductStockService;
use App\Models\LowStockAlert;
use App\Models\Material;
use App\Models\ProductVariant;
use App\Models\User;
use App\Notifications\LowStockNotification;
use Illuminate\Support\Facades\Notification;

class CheckLowStockLevels extends Command
{
    protected $signature = 'stock:check-low-levels';
    protected $description = 'Check material and product stock levels against reorder thresholds and fire alerts.';

    public function handle(
        MaterialStockService $materialStockService,
        ProductStockService $productStockService
    ): int {
        $this->info('Checking low stock levels...');

        // Admin users to notify (safe permission check — never throws PermissionDoesNotExist)
        $admins = User::active()->get()->filter(function (User $user) {
            return $user->isSuperAdmin()
                || $user->can('products.manage')
                || $user->can('products.stock.adjust');
        });

        // 1. Process Raw Materials
        $lowMaterials = $materialStockService->getLowStockMaterials(500);
        $lowMaterialIds = $lowMaterials->pluck('id')->toArray();

        foreach ($lowMaterials as $material) {
            $alert = LowStockAlert::where('stockable_type', Material::class)
                ->where('stockable_id', $material->id)
                ->whereNull('resolved_at')
                ->first();

            if (!$alert) {
                LowStockAlert::create([
                    'stockable_type' => Material::class,
                    'stockable_id'   => $material->id,
                    'triggered_at'   => now(),
                ]);

                if ($admins->isNotEmpty()) {
                    Notification::send($admins, new LowStockNotification(
                        itemName: $material->name,
                        itemSku: $material->sku,
                        currentStock: $material->total_stock,
                        reorderLevel: $material->reorder_level,
                        itemType: 'raw_material'
                    ));
                }
            }
        }

        // Auto-resolve material alerts when stock rises above threshold
        LowStockAlert::where('stockable_type', Material::class)
            ->whereNull('resolved_at')
            ->whereNotIn('stockable_id', $lowMaterialIds)
            ->update(['resolved_at' => now()]);

        // 2. Process Finished Goods Product Variants
        $lowProducts = $productStockService->getLowStockProducts(500);
        $lowProductIds = $lowProducts->pluck('id')->toArray();

        foreach ($lowProducts as $variant) {
            $alert = LowStockAlert::where('stockable_type', ProductVariant::class)
                ->where('stockable_id', $variant->id)
                ->whereNull('resolved_at')
                ->first();

            if (!$alert) {
                LowStockAlert::create([
                    'stockable_type' => ProductVariant::class,
                    'stockable_id'   => $variant->id,
                    'triggered_at'   => now(),
                ]);

                if ($admins->isNotEmpty()) {
                    Notification::send($admins, new LowStockNotification(
                        itemName: $variant->product?->name ?? 'Product Variant',
                        itemSku: $variant->sku,
                        currentStock: $variant->total_stock,
                        reorderLevel: $variant->reorder_level ?? 5.0,
                        itemType: 'finished_goods'
                    ));
                }
            }
        }

        // Auto-resolve product variant alerts when stock rises above threshold
        LowStockAlert::where('stockable_type', ProductVariant::class)
            ->whereNull('resolved_at')
            ->whereNotIn('stockable_id', $lowProductIds)
            ->update(['resolved_at' => now()]);

        $this->info('Low stock check complete.');
        return 0;
    }
}
