<?php

use Illuminate\Database\Migrations\Migration;
use App\Models\Account;

return new class extends Migration
{
    public function up(): void
    {
        Account::firstOrCreate(
            ['code' => '1070'],
            [
                'name' => 'Courier Receivable (Steadfast)',
                'type' => 'asset',
            ]
        );
    }

    public function down(): void
    {
        Account::where('code', '1070')->delete();
    }
};
