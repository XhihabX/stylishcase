<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('worker_daily_logs')) {
            Schema::table('worker_daily_logs', function (Blueprint $table) {
                if (!Schema::hasColumn('worker_daily_logs', 'product_id')) {
                    $table->foreignId('product_id')->nullable()->after('worker_id')->constrained('products')->onDelete('set null');
                }
                if (!Schema::hasColumn('worker_daily_logs', 'product_variant_id')) {
                    $table->foreignId('product_variant_id')->nullable()->after('product_id')->constrained('product_variants')->onDelete('set null');
                }
                if (!Schema::hasColumn('worker_daily_logs', 'product_name')) {
                    $table->string('product_name', 255)->nullable()->after('product_variant_id');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('worker_daily_logs')) {
            Schema::table('worker_daily_logs', function (Blueprint $table) {
                if (Schema::hasColumn('worker_daily_logs', 'product_name')) {
                    $table->dropColumn('product_name');
                }
                if (Schema::hasColumn('worker_daily_logs', 'product_variant_id')) {
                    $table->dropForeign(['product_variant_id']);
                    $table->dropColumn('product_variant_id');
                }
                if (Schema::hasColumn('worker_daily_logs', 'product_id')) {
                    $table->dropForeign(['product_id']);
                    $table->dropColumn('product_id');
                }
            });
        }
    }
};
