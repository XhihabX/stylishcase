<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── Worker Categories ─────────────────────────────────────────────────
        Schema::create('worker_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->timestamps();
        });

        // ── Workers ───────────────────────────────────────────────────────────
        Schema::create('workers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone', 30)->nullable();
            $table->string('nid_number')->nullable()->unique();
            $table->unsignedBigInteger('category_id')->nullable();
            $table->unsignedBigInteger('location_id');
            $table->decimal('daily_rate', 10, 2)->default(0);
            $table->enum('salary_type', ['daily', 'monthly', 'per_piece'])->default('daily');
            $table->enum('status', ['active', 'inactive', 'terminated'])->default('active');
            $table->date('joined_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status');
            $table->index('location_id');

            $table->foreign('category_id')
                ->references('id')->on('worker_categories')->onDelete('set null');
            $table->foreign('location_id')
                ->references('id')->on('locations');
        });

        // ── Attendance ────────────────────────────────────────────────────────
        Schema::create('worker_attendance', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('worker_id');
            $table->unsignedBigInteger('location_id');
            $table->date('date');
            $table->enum('status', ['present', 'absent', 'half_day', 'on_leave'])->default('present');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['worker_id', 'date']);          // one record per worker per day
            $table->index('date');

            $table->foreign('worker_id')->references('id')->on('workers')->onDelete('cascade');
            $table->foreign('location_id')->references('id')->on('locations');
        });

        // ── Salary Records ────────────────────────────────────────────────────
        Schema::create('worker_salary_records', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('worker_id');
            $table->unsignedBigInteger('location_id');
            $table->date('period_start');
            $table->date('period_end');
            $table->unsignedInteger('working_days')->default(0);
            $table->unsignedInteger('absent_days')->default(0);
            $table->decimal('gross_salary', 12, 2)->default(0);
            $table->decimal('deductions', 12, 2)->default(0);
            $table->decimal('net_salary', 12, 2)->default(0);
            $table->enum('status', ['pending', 'paid'])->default('pending');
            $table->timestamp('paid_at')->nullable();
            $table->unsignedBigInteger('paid_by')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['worker_id', 'status']);

            $table->foreign('worker_id')->references('id')->on('workers');
            $table->foreign('location_id')->references('id')->on('locations');
            $table->foreign('paid_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('worker_salary_records');
        Schema::dropIfExists('worker_attendance');
        Schema::dropIfExists('workers');
        Schema::dropIfExists('worker_categories');
    }
};
