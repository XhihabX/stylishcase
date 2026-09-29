<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('product_variants', 'image_url')) {
            Schema::table('product_variants', function (Blueprint $table) {
                $table->string('image_url')->nullable()->after('color');
            });
        }

        if (!Schema::hasColumn('products', 'product_type')) {
            Schema::table('products', function (Blueprint $table) {
                $table->string('product_type')->default('variant')->after('category_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('product_variants', 'image_url')) {
            Schema::table('product_variants', function (Blueprint $table) {
                $table->dropColumn('image_url');
            });
        }

        if (Schema::hasColumn('products', 'product_type')) {
            Schema::table('products', function (Blueprint $table) {
                $table->dropColumn('product_type');
            });
        }
    }
};
