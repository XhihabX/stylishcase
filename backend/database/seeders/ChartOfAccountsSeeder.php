<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Account;

class ChartOfAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            // ASSETS (1000s)
            ['code' => '1010', 'name' => 'Cash on Hand', 'type' => 'asset'],
            ['code' => '1020', 'name' => 'Bank Account', 'type' => 'asset'],
            ['code' => '1030', 'name' => 'Mobile Money (bKash/Nagad)', 'type' => 'asset'],
            ['code' => '1040', 'name' => 'Accounts Receivable', 'type' => 'asset'],
            ['code' => '1050', 'name' => 'Raw Material Inventory', 'type' => 'asset'],
            ['code' => '1060', 'name' => 'Finished Goods Inventory', 'type' => 'asset'],

            // LIABILITIES (2000s)
            ['code' => '2010', 'name' => 'Accounts Payable (Suppliers)', 'type' => 'liability'],
            ['code' => '2020', 'name' => 'Accrued Payroll', 'type' => 'liability'],

            // EQUITY (3000s)
            ['code' => '3010', "name" => "Owner's Capital", 'type' => 'equity'],
            ['code' => '3020', 'name' => 'Retained Earnings', 'type' => 'equity'],

            // REVENUE (4000s)
            ['code' => '4010', 'name' => 'E-commerce Sales Revenue', 'type' => 'revenue'],
            ['code' => '4020', 'name' => 'POS Sales Revenue', 'type' => 'revenue'],

            // EXPENSES / COGS (5000s)
            ['code' => '5010', 'name' => 'Cost of Goods Sold (COGS)', 'type' => 'expense'],
            ['code' => '5020', 'name' => 'Raw Material Consumption Expense', 'type' => 'expense'],
            ['code' => '5030', 'name' => 'Factory Labor / Payroll Expense', 'type' => 'expense'],
            ['code' => '5040', 'name' => 'Operating & Administrative Expense', 'type' => 'expense'],
            ['code' => '5050', 'name' => 'Customer Returns & Refunds', 'type' => 'expense'],
        ];

        foreach ($accounts as $acc) {
            Account::firstOrCreate(['code' => $acc['code']], $acc);
        }
    }
}
