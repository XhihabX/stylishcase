<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('material_stock', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('material_id');
            $table->unsignedBigInteger('location_id');
            $table->decimal('quantity', 14, 4)->default(0); // cached balance — never edit directly

            $table->unique(['material_id', 'location_id']);

            $table->foreign('material_id')->references('id')->on('materials')->onDelete('cascade');
            $table->foreign('location_id')->references('id')->on('locations')->onDelete('cascade');
        });

        Schema::create('material_stock_movements', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('material_id');
            $table->unsignedBigInteger('location_id');
            $table->enum('type', [
                'purchase_in',
                'consumption_out',
                'wastage',
                'adjustment_in',
                'adjustment_out',
                'transfer_in',
                'transfer_out',
                'opening_balance',  // initial setup
            ]);
            $table->decimal('quantity', 14, 4); // always positive; type determines direction
            // Polymorphic reference (PO, WorkOrder, Transfer, Manual)
            $table->string('reference_type')->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->text('notes')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['material_id', 'location_id']);
            $table->index(['reference_type', 'reference_id']);
            $table->index('created_at');

            $table->foreign('material_id')->references('id')->on('materials');
            $table->foreign('location_id')->references('id')->on('locations');
            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('material_stock_movements');
        Schema::dropIfExists('material_stock');
    }
};
