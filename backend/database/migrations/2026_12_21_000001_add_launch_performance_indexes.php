<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private function addIndexIfMissing(string $table, string $column, string $indexName): void
    {
        if (!Schema::hasTable($table) || !Schema::hasColumn($table, $column)) {
            return;
        }

        try {
            $existing = Schema::getIndexListing($table);
            if (in_array($indexName, $existing, true)) {
                return;
            }
        } catch (\Throwable $e) {
            // Fallback to safe try/catch index creation below
        }

        try {
            Schema::table($table, function (Blueprint $blueprint) use ($column, $indexName) {
                $blueprint->index($column, $indexName);
            });
        } catch (\Throwable $e) {
            // Index already exists on MySQL/MariaDB — safe no-op
        }
    }

    public function up(): void
    {
        $this->addIndexIfMissing('orders', 'guest_phone', 'orders_guest_phone_idx');
        $this->addIndexIfMissing('customers', 'phone', 'customers_phone_idx');
        $this->addIndexIfMissing('customers', 'email', 'customers_email_idx');
        $this->addIndexIfMissing('products', 'is_ecom_active', 'products_is_ecom_active_idx');
        $this->addIndexIfMissing('shipments', 'tracking_code', 'shipments_tracking_code_idx');
        $this->addIndexIfMissing('shipments', 'tracking_number', 'shipments_tracking_number_idx');
        $this->addIndexIfMissing('shipments', 'consignment_id', 'shipments_consignment_id_idx');
        $this->addIndexIfMissing('shipments', 'invoice', 'shipments_invoice_idx');
    }

    public function down(): void
    {
        $targets = [
            ['orders', 'orders_guest_phone_idx'],
            ['customers', 'customers_phone_idx'],
            ['customers', 'customers_email_idx'],
            ['products', 'products_is_ecom_active_idx'],
            ['shipments', 'shipments_tracking_code_idx'],
            ['shipments', 'shipments_tracking_number_idx'],
            ['shipments', 'shipments_consignment_id_idx'],
            ['shipments', 'shipments_invoice_idx'],
        ];

        foreach ($targets as [$table, $indexName]) {
            if (!Schema::hasTable($table)) continue;
            try {
                Schema::table($table, function (Blueprint $blueprint) use ($indexName) {
                    $blueprint->dropIndex($indexName);
                });
            } catch (\Throwable $e) {
                // Already dropped
            }
        }
    }
};
