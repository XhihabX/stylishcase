<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('material_purchase_orders', function (Blueprint $table) {
            $table->id();
            $table->string('po_number')->unique(); // e.g. PO-2026-0001
            $table->unsignedBigInteger('supplier_id');
            $table->unsignedBigInteger('location_id'); // receiving location
            $table->enum('status', [
                'draft',
                'pending_approval',
                'approved',
                'partially_received',
                'received',
                'cancelled',
            ])->default('draft');
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('total', 14, 2)->default(0);
            $table->text('notes')->nullable();
            $table->unsignedBigInteger('created_by');
            $table->unsignedBigInteger('approved_by')->nullable();
            $table->timestamp('ordered_at')->nullable();
            $table->date('expected_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status');
            $table->index('supplier_id');

            $table->foreign('supplier_id')->references('id')->on('suppliers');
            $table->foreign('location_id')->references('id')->on('locations');
            $table->foreign('created_by')->references('id')->on('users');
            $table->foreign('approved_by')->references('id')->on('users')->nullOnDelete();
        });

        Schema::create('material_purchase_order_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('material_purchase_order_id');
            $table->unsignedBigInteger('material_id');
            $table->decimal('quantity_ordered', 14, 4);
            $table->decimal('quantity_received', 14, 4)->default(0);
            $table->decimal('unit_cost', 12, 4);
            $table->decimal('line_total', 14, 2)->storedAs('quantity_ordered * unit_cost');

            $table->foreign('material_purchase_order_id')
                ->references('id')
                ->on('material_purchase_orders')
                ->onDelete('cascade');
            $table->foreign('material_id')->references('id')->on('materials');
        });

        Schema::create('material_wastage', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('material_id');
            $table->unsignedBigInteger('location_id');
            $table->decimal('quantity', 14, 4);
            $table->string('reason');
            $table->unsignedBigInteger('recorded_by');
            $table->timestamp('occurred_at');
            $table->timestamps();

            $table->index('material_id');
            $table->foreign('material_id')->references('id')->on('materials');
            $table->foreign('location_id')->references('id')->on('locations');
            $table->foreign('recorded_by')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('material_wastage');
        Schema::dropIfExists('material_purchase_order_items');
        Schema::dropIfExists('material_purchase_orders');
    }
};
