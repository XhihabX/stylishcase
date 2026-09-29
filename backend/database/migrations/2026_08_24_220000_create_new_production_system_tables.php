<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── 1. Product Bill of Materials (BOM) ──────────────────────────────────
        if (!Schema::hasTable('product_boms')) {
            Schema::create('product_boms', function (Blueprint $table) {
                $table->id();
                $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
                $table->foreignId('product_variant_id')->nullable()->constrained('product_variants')->onDelete('cascade');
                $table->foreignId('material_id')->constrained('materials')->onDelete('cascade');
                $table->decimal('quantity_per_unit', 10, 4); // meters/units of material per product unit
                $table->timestamps();

                $table->index(['product_id', 'product_variant_id']);
            });
        }

        // ── 2. Worker Product Piece-Rates ──────────────────────────────────────
        if (!Schema::hasTable('worker_product_rates')) {
            Schema::create('worker_product_rates', function (Blueprint $table) {
                $table->id();
                $table->foreignId('worker_id')->constrained('workers')->onDelete('cascade');
                $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
                $table->foreignId('product_variant_id')->nullable()->constrained('product_variants')->onDelete('cascade');
                $table->decimal('rate_per_unit', 12, 2);
                $table->date('effective_from')->default(now());
                $table->timestamps();

                $table->index(['worker_id', 'product_id', 'product_variant_id']);
            });
        }

        // ── 3. Production Contracts ─────────────────────────────────────────────
        if (!Schema::hasTable('production_contracts')) {
            Schema::create('production_contracts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('worker_id')->constrained('workers')->onDelete('cascade');
                $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
                $table->foreignId('product_variant_id')->nullable()->constrained('product_variants')->onDelete('cascade');
                $table->integer('target_quantity');
                $table->decimal('total_contract_price', 12, 2);
                $table->integer('units_completed')->default(0);
                $table->string('status', 20)->default('active'); // active, completed, cancelled
                $table->date('start_date')->nullable();
                $table->date('end_date')->nullable();
                $table->timestamps();

                $table->index(['worker_id', 'product_id', 'status']);
            });
        }

        // ── 4. Daily Production Entries ────────────────────────────────────────
        if (!Schema::hasTable('daily_production_entries')) {
            Schema::create('daily_production_entries', function (Blueprint $table) {
                $table->id();
                $table->date('entry_date');
                $table->foreignId('worker_id')->constrained('workers')->onDelete('cascade');
                $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
                $table->decimal('cash_advance_paid', 12, 2)->default(0);
                $table->decimal('total_bill', 12, 2)->default(0);
                $table->text('notes')->nullable();
                $table->string('created_by')->nullable();
                $table->timestamps();

                $table->index(['entry_date', 'worker_id', 'product_id']);
            });
        }

        // ── 5. Daily Production Entry Items ────────────────────────────────────
        if (!Schema::hasTable('daily_production_entry_items')) {
            Schema::create('daily_production_entry_items', function (Blueprint $table) {
                $table->id();
                $table->foreignId('entry_id')->constrained('daily_production_entries')->onDelete('cascade');
                $table->foreignId('product_variant_id')->constrained('product_variants')->onDelete('cascade');
                $table->integer('quantity');
                $table->decimal('unit_rate_used', 12, 2)->default(0);
                $table->decimal('line_amount', 12, 2)->default(0);
                $table->timestamps();

                $table->index(['entry_id', 'product_variant_id']);
            });
        }

        // ── 6. Worker Ledger Entries (Fast UI Calendar Query Table) ────────────
        if (!Schema::hasTable('worker_ledger_entries')) {
            Schema::create('worker_ledger_entries', function (Blueprint $table) {
                $table->id();
                $table->foreignId('worker_id')->constrained('workers')->onDelete('cascade');
                $table->date('date');
                $table->string('type', 30); // earned, advance_paid
                $table->decimal('amount', 12, 2);
                $table->decimal('running_balance', 12, 2);
                $table->string('reference_type')->nullable(); // DailyProductionEntry
                $table->unsignedBigInteger('reference_id')->nullable();
                $table->timestamps();

                $table->index(['worker_id', 'date']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('worker_ledger_entries');
        Schema::dropIfExists('daily_production_entry_items');
        Schema::dropIfExists('daily_production_entries');
        Schema::dropIfExists('production_contracts');
        Schema::dropIfExists('worker_product_rates');
        Schema::dropIfExists('product_boms');
    }
};
