<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('product_stock', 'average_cost')) {
            Schema::table('product_stock', function (Blueprint $table) {
                $table->decimal('average_cost', 12, 2)->default(0.00)->after('quantity');
            });
        }

        if (!Schema::hasColumn('order_items', 'cost_at_sale')) {
            Schema::table('order_items', function (Blueprint $table) {
                $table->decimal('cost_at_sale', 12, 2)->default(0.00)->after('unit_price');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('product_stock', 'average_cost')) {
            Schema::table('product_stock', function (Blueprint $table) {
                $table->dropColumn('average_cost');
            });
        }

        if (Schema::hasColumn('order_items', 'cost_at_sale')) {
            Schema::table('order_items', function (Blueprint $table) {
                $table->dropColumn('cost_at_sale');
            });
        }
    }
};
