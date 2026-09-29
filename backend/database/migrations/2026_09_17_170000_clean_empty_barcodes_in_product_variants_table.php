<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('product_variants') && Schema::hasColumn('product_variants', 'barcode')) {
            DB::table('product_variants')
                ->where('barcode', '')
                ->orWhereRaw("TRIM(barcode) = ''")
                ->update(['barcode' => null]);
        }
    }

    public function down(): void
    {
        // No-op: NULL is the desired canonical state for unique optional columns
    }
};
