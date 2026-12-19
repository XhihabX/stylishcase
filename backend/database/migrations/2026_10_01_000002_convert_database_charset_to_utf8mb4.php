<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Isolate ALTER DATABASE so lack of DB-level privilege on shared cPanel does not skip ALTER TABLE
        try {
            $dbName = DB::getDatabaseName();
            if ($dbName) {
                DB::statement("ALTER DATABASE `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
            }
        } catch (\Throwable $e) {
            logger()->warning('Database-level utf8mb4 alter skipped: ' . $e->getMessage());
        }

        try {
            $tables = [
                'products',
                'product_categories',
                'product_variants',
                'product_images',
                'reviews',
                'orders',
                'order_items',
                'customers',
                'settings',
                'workers',
                'worker_categories',
                'worker_daily_logs',
                'materials',
                'material_categories',
                'suppliers',
                'work_orders',
                'production_contracts',
                'daily_production_entries',
                'coupons',
            ];

            foreach ($tables as $table) {
                if (Schema::hasTable($table)) {
                    DB::statement("ALTER TABLE `{$table}` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
                }
            }
        } catch (\Throwable $e) {
            // Fail gracefully if driver does not support alter or in sqlite test environments
            logger()->warning('Table utf8mb4 conversion migration error: ' . $e->getMessage());
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No down migration needed for charset conversion
    }
};
