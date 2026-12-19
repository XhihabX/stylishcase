<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    private function getExistingIndexNames(string $tableName): array
    {
        try {
            if (DB::getDriverName() === 'mysql') {
                $indexes = DB::select("SHOW INDEX FROM `{$tableName}`");
                return collect($indexes)->pluck('Key_name')->toArray();
            }
            $indexes = Schema::getIndexes($tableName);
            return collect($indexes)->pluck('name')->toArray();
        } catch (\Throwable $e) {
            return [];
        }
    }

    public function up(): void
    {
        // 1. Products table
        if (Schema::hasTable('products')) {
            Schema::table('products', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('products');

                if (!in_array('idx_products_status', $existingIndexes)) {
                    $table->index('status', 'idx_products_status');
                }
                if (!in_array('idx_products_category_id', $existingIndexes)) {
                    $table->index('category_id', 'idx_products_category_id');
                }
                if (Schema::hasColumn('products', 'is_featured') && !in_array('idx_products_is_featured', $existingIndexes)) {
                    $table->index('is_featured', 'idx_products_is_featured');
                }
                if (!in_array('idx_products_created_at', $existingIndexes)) {
                    $table->index('created_at', 'idx_products_created_at');
                }
            });
        }

        // 2. Orders table
        if (Schema::hasTable('orders')) {
            Schema::table('orders', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('orders');

                if (!in_array('idx_orders_customer_id', $existingIndexes)) {
                    $table->index('customer_id', 'idx_orders_customer_id');
                }
                if (!in_array('idx_orders_status', $existingIndexes)) {
                    $table->index('status', 'idx_orders_status');
                }
                if (!in_array('idx_orders_payment_status', $existingIndexes)) {
                    $table->index('payment_status', 'idx_orders_payment_status');
                }
                if (!in_array('idx_orders_order_number', $existingIndexes)) {
                    $table->index('order_number', 'idx_orders_order_number');
                }
                if (!in_array('idx_orders_created_at', $existingIndexes)) {
                    $table->index('created_at', 'idx_orders_created_at');
                }
            });
        }

        // 3. Order Items table
        if (Schema::hasTable('order_items')) {
            Schema::table('order_items', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('order_items');

                if (!in_array('idx_order_items_order_id', $existingIndexes)) {
                    $table->index('order_id', 'idx_order_items_order_id');
                }
                if (Schema::hasColumn('order_items', 'product_id') && !in_array('idx_order_items_product_id', $existingIndexes)) {
                    $table->index('product_id', 'idx_order_items_product_id');
                } elseif (Schema::hasColumn('order_items', 'product_variant_id') && !in_array('idx_order_items_variant_id', $existingIndexes)) {
                    $table->index('product_variant_id', 'idx_order_items_variant_id');
                }
            });
        }

        // 4. Daily Production Entries table
        if (Schema::hasTable('daily_production_entries')) {
            Schema::table('daily_production_entries', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('daily_production_entries');

                if (!in_array('idx_daily_prod_worker_date', $existingIndexes)) {
                    $table->index(['worker_id', 'entry_date'], 'idx_daily_prod_worker_date');
                }
                if (!in_array('idx_daily_prod_product_id', $existingIndexes)) {
                    $table->index('product_id', 'idx_daily_prod_product_id');
                }
            });
        }

        // 5. Workers table
        if (Schema::hasTable('workers')) {
            Schema::table('workers', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('workers');

                if (!in_array('idx_workers_status', $existingIndexes)) {
                    $table->index('status', 'idx_workers_status');
                }
            });
        }

        // 6. Materials table
        if (Schema::hasTable('materials')) {
            Schema::table('materials', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('materials');

                if (!in_array('idx_materials_is_active', $existingIndexes)) {
                    $table->index('is_active', 'idx_materials_is_active');
                }
            });
        }

        // 7. Shipments table
        if (Schema::hasTable('shipments')) {
            Schema::table('shipments', function (Blueprint $table) {
                $existingIndexes = $this->getExistingIndexNames('shipments');

                if (!in_array('idx_shipments_order_id', $existingIndexes)) {
                    $table->index('order_id', 'idx_shipments_order_id');
                }
                if (!in_array('idx_shipments_status', $existingIndexes)) {
                    $table->index('status', 'idx_shipments_status');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('products')) {
            Schema::table('products', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_products_status');
                $table->dropIndexIfExists('idx_products_category_id');
                $table->dropIndexIfExists('idx_products_is_featured');
                $table->dropIndexIfExists('idx_products_created_at');
            });
        }

        if (Schema::hasTable('orders')) {
            Schema::table('orders', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_orders_customer_id');
                $table->dropIndexIfExists('idx_orders_status');
                $table->dropIndexIfExists('idx_orders_payment_status');
                $table->dropIndexIfExists('idx_orders_order_number');
                $table->dropIndexIfExists('idx_orders_created_at');
            });
        }

        if (Schema::hasTable('order_items')) {
            Schema::table('order_items', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_order_items_order_id');
                $table->dropIndexIfExists('idx_order_items_product_id');
            });
        }

        if (Schema::hasTable('daily_production_entries')) {
            Schema::table('daily_production_entries', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_daily_prod_worker_date');
                $table->dropIndexIfExists('idx_daily_prod_product_id');
            });
        }

        if (Schema::hasTable('workers')) {
            Schema::table('workers', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_workers_status');
            });
        }

        if (Schema::hasTable('materials')) {
            Schema::table('materials', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_materials_is_active');
            });
        }

        if (Schema::hasTable('shipments')) {
            Schema::table('shipments', function (Blueprint $table) {
                $table->dropIndexIfExists('idx_shipments_order_id');
                $table->dropIndexIfExists('idx_shipments_status');
            });
        }
    }
};
