<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('product_variants', 'reorder_level')) {
            Schema::table('product_variants', function (Blueprint $table) {
                $table->decimal('reorder_level', 12, 2)->default(5.00)->after('cost_price');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('product_variants', 'reorder_level')) {
            Schema::table('product_variants', function (Blueprint $table) {
                $table->dropColumn('reorder_level');
            });
        }
    }
};
