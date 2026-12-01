<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            if (! Schema::hasColumn('expenses', 'title')) {
                $table->string('title', 255)->nullable()->after('location_id');
            }
            if (! Schema::hasColumn('expenses', 'quantity')) {
                $table->decimal('quantity', 10, 2)->default(1)->after('title');
            }
            if (! Schema::hasColumn('expenses', 'unit_rate')) {
                $table->decimal('unit_rate', 12, 2)->nullable()->after('quantity');
            }
            if (! Schema::hasColumn('expenses', 'paid_amount')) {
                $table->decimal('paid_amount', 12, 2)->nullable()->after('amount');
            }
            if (! Schema::hasColumn('expenses', 'payment_method')) {
                $table->string('payment_method', 50)->default('cash')->after('paid_amount');
            }
            if (! Schema::hasColumn('expenses', 'vendor_name')) {
                $table->string('vendor_name', 150)->nullable()->after('payment_method');
            }
            if (! Schema::hasColumn('expenses', 'reference_no')) {
                $table->string('reference_no', 100)->nullable()->after('vendor_name');
            }
        });
    }

    public function down(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            $cols = ['title', 'quantity', 'unit_rate', 'paid_amount', 'payment_method', 'vendor_name', 'reference_no'];
            foreach ($cols as $col) {
                if (Schema::hasColumn('expenses', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
