<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            if (!Schema::hasColumn('products', 'is_pos_active')) {
                $table->boolean('is_pos_active')->default(true)->after('status');
            }
            if (!Schema::hasColumn('products', 'is_ecom_active')) {
                $table->boolean('is_ecom_active')->default(true)->after('is_pos_active');
            }
        });

        // Sync old status to new booleans
        DB::table('products')->update([
            'is_pos_active' => DB::raw("CASE WHEN status = 'active' THEN 1 ELSE 0 END"),
            'is_ecom_active' => DB::raw("CASE WHEN status = 'active' THEN 1 ELSE 0 END")
        ]);
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            if (Schema::hasColumn('products', 'is_pos_active')) {
                $table->dropColumn('is_pos_active');
            }
            if (Schema::hasColumn('products', 'is_ecom_active')) {
                $table->dropColumn('is_ecom_active');
            }
        });
    }
};
