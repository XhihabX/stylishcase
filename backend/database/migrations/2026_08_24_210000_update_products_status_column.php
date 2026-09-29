<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Change status column to string/varchar to flexibly support 'active', 'inactive', 'draft', 'archived'
        Schema::table('products', function (Blueprint $table) {
            $table->string('status', 50)->default('inactive')->change();
        });

        // Migrate any existing 'draft' status items to 'inactive'
        DB::table('products')->where('status', 'draft')->update(['status' => 'inactive']);
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('status', 50)->default('draft')->change();
        });
    }
};
