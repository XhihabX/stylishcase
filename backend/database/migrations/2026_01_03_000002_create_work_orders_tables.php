<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── Work Orders ───────────────────────────────────────────────────────
        Schema::create('work_orders', function (Blueprint $table) {
            $table->id();
            $table->string('wo_number')->unique();                   // WO-2026-0001
            $table->unsignedBigInteger('location_id');
            $table->enum('status', [
                'draft',
                'in_progress',
                'paused',
                'completed',
                'cancelled',
            ])->default('draft');
            $table->text('notes')->nullable();
            $table->unsignedBigInteger('created_by');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status');
            $table->foreign('location_id')->references('id')->on('locations');
            $table->foreign('created_by')->references('id')->on('users');
        });

        // ── Work Order Items (what to produce) ────────────────────────────────
        Schema::create('work_order_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('work_order_id');
            $table->unsignedBigInteger('product_id')->nullable();    // linked once Phase 3 builds products
            $table->string('description');                           // always present — fallback for no product
            $table->decimal('quantity_planned', 12, 3);
            $table->decimal('quantity_completed', 12, 3)->default(0);

            $table->foreign('work_order_id')
                ->references('id')->on('work_orders')->onDelete('cascade');
        });

        // ── Worker Assignments ────────────────────────────────────────────────
        Schema::create('work_order_worker_assignments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('work_order_id');
            $table->unsignedBigInteger('worker_id');
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('unassigned_at')->nullable();

            $table->unique(['work_order_id', 'worker_id']);
            $table->foreign('work_order_id')
                ->references('id')->on('work_orders')->onDelete('cascade');
            $table->foreign('worker_id')->references('id')->on('workers');
        });

        // ── Material Consumption (created on work order completion) ───────────
        Schema::create('work_order_material_consumption', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('work_order_id');
            $table->unsignedBigInteger('material_id');
            $table->decimal('quantity_consumed', 14, 4);
            $table->unsignedBigInteger('created_by');
            $table->timestamp('created_at')->useCurrent();

            $table->index('work_order_id');

            $table->foreign('work_order_id')
                ->references('id')->on('work_orders')->onDelete('cascade');
            $table->foreign('material_id')->references('id')->on('materials');
            $table->foreign('created_by')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_order_material_consumption');
        Schema::dropIfExists('work_order_worker_assignments');
        Schema::dropIfExists('work_order_items');
        Schema::dropIfExists('work_orders');
    }
};
