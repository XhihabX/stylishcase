<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Shipment;
use App\Services\ShipmentService;

class SyncCourierShipments extends Command
{
    protected $signature = 'courier:sync-status';
    protected $description = 'Poll courier APIs (Steadfast) to update pending shipment statuses and sync data model fields.';

    public function handle(ShipmentService $shipmentService): int
    {
        $this->info('Polling courier status updates...');

        $pendingShipments = Shipment::whereNotIn('status', ['delivered', 'returned', 'failed'])
            ->where(function ($q) {
                $q->whereNull('last_synced_at')
                  ->orWhere('last_synced_at', '<=', now()->subMinutes(15));
            })
            ->orderBy('last_synced_at')
            ->limit(60)
            ->get();

        $updatedCount = 0;
        foreach ($pendingShipments as $shipment) {
            try {
                $shipmentService->syncShipmentStatus($shipment);
                $updatedCount++;
            } catch (\Throwable $e) {
                $this->error("Failed to sync shipment #{$shipment->id}: {$e->getMessage()}");
            }
        }

        $this->info("Completed courier sync. Processed {$updatedCount}/{$pendingShipments->count()} shipments.");

        // Periodic Steadfast Remittance Sync
        try {
            $remittanceResult = app(\App\Services\CourierFinanceService::class)->syncRemittances();
            $this->info("Remittance payout sync: {$remittanceResult['synced_count']} new payout(s) recorded.");
        } catch (\Throwable $e) {
            $this->error("Remittance sync error: {$e->getMessage()}");
        }

        return 0;
    }
}
