<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('worker_attendance', function (Blueprint $table) {
            $table->string('item_name', 100)->nullable()->default('Panjabi')->after('status');
            $table->decimal('piece_count', 10, 2)->default(0)->after('item_name');
            $table->decimal('piece_rate', 10, 2)->default(0)->after('piece_count');
            $table->decimal('total_earned', 10, 2)->default(0)->after('piece_rate');
        });
    }

    public function down(): void
    {
        Schema::table('worker_attendance', function (Blueprint $table) {
            $table->dropColumn(['item_name', 'piece_count', 'piece_rate', 'total_earned']);
        });
    }
};
