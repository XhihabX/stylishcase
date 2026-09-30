<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('worker_daily_logs')) {
            Schema::create('worker_daily_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('worker_id')->constrained('workers')->onDelete('cascade');
                $table->date('date');
                $table->string('work_type', 30)->default('pieces'); // 'pieces' or 'days'
                $table->decimal('units_completed', 10, 2)->default(0);
                $table->decimal('unit_rate', 12, 2)->default(0);
                $table->decimal('earned_amount', 12, 2)->default(0);
                $table->decimal('advance_taken', 12, 2)->default(0);
                $table->decimal('running_balance', 12, 2)->default(0);
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->index(['worker_id', 'date']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('worker_daily_logs');
    }
};
