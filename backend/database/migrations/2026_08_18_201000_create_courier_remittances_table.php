<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('courier_remittances')) {
            Schema::create('courier_remittances', function (Blueprint $table) {
                $table->id();
                $table->string('courier')->default('steadfast');
                $table->string('remittance_id')->nullable()->index();
                $table->string('reference')->nullable();
                $table->decimal('amount', 12, 2)->default(0.00);
                $table->timestamp('remittance_date')->nullable();
                $table->string('status')->default('completed');
                $table->json('raw_data')->nullable();
                $table->foreignId('journal_entry_id')->nullable()->constrained('journal_entries')->nullOnDelete();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('courier_remittances');
    }
};
