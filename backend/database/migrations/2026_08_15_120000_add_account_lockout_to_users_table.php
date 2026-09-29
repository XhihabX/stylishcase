<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('users', 'failed_login_attempts') || !Schema::hasColumn('users', 'locked_until')) {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'failed_login_attempts')) {
                    $table->unsignedInteger('failed_login_attempts')->default(0)->after('last_login_at');
                }
                if (!Schema::hasColumn('users', 'locked_until')) {
                    $table->timestamp('locked_until')->nullable()->after('failed_login_attempts');
                }
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $cols = [];
            if (Schema::hasColumn('users', 'failed_login_attempts')) $cols[] = 'failed_login_attempts';
            if (Schema::hasColumn('users', 'locked_until')) $cols[] = 'locked_until';
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
