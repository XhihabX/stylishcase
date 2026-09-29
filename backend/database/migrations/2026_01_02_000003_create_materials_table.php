<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('materials', function (Blueprint $table) {
            $table->id();
            $table->string('sku')->unique();
            $table->string('name');
            $table->unsignedBigInteger('category_id')->nullable();
            $table->enum('unit_of_measure', [
                'm',       // metre (fabric)
                'yard',    // yard
                'kg',      // kilogram
                'g',       // gram
                'pcs',     // pieces / units
                'roll',    // roll
                'litre',   // liquid
                'pack',    // pack / bundle
            ])->default('pcs');
            $table->decimal('reorder_level', 12, 3)->default(0); // alert when stock <= this
            $table->decimal('standard_cost', 12, 4)->default(0); // cost per UOM
            $table->string('image_path')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('category_id')
                ->references('id')
                ->on('material_categories')
                ->onDelete('set null');

            $table->index('is_active');
            $table->index('category_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};
