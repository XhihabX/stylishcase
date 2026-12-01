<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DailyExpenseTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $role = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $perm = Permission::firstOrCreate(['name' => 'finance.expenses.manage', 'guard_name' => 'web']);
        $role->givePermissionTo($perm);

        $this->admin = User::factory()->create([
            'status' => 'active',
        ]);
        $this->admin->assignRole($role);
    }

    public function test_expense_categories_auto_seed_starter_list(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/finance/expense-categories');

        $response->assertStatus(200)
            ->assertJson(['success' => true]);

        $this->assertGreaterThanOrEqual(8, count($response->json('data')));
    }

    public function test_universal_daily_expense_crud_and_monthly_ledger(): void
    {
        // Create using custom category_name + Qty x Rate + partial payment
        $createRes = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/finance/expenses', [
                'date'           => '2026-12-05',
                'category_name'  => 'Marketing & Ads',
                'title'          => 'Instagram Case Campaign',
                'quantity'       => 2,
                'unit_rate'      => 800,
                'paid_amount'    => 1000,
                'payment_method' => 'bkash',
                'vendor_name'    => 'Meta',
                'reference_no'   => 'TRX-998',
            ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('data.amount', 1600)
            ->assertJsonPath('data.paid_amount', 1000)
            ->assertJsonPath('data.due_amount', 600);

        $expenseId = $createRes->json('data.id');
        $categoryId = $createRes->json('data.expense_category_id');

        // Verify Day 1-31 Monthly Ledger aggregation
        $ledgerRes = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/finance/expenses/monthly-ledger?year=2026&month=12');

        $ledgerRes->assertStatus(200)
            ->assertJsonPath('data.days_in_month', 31)
            ->assertJsonPath('data.summary.month_total', 1600)
            ->assertJsonPath('data.summary.month_paid', 1000)
            ->assertJsonPath('data.summary.month_due', 600);

        // Settle full balance via PUT
        $updateRes = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/finance/expenses/{$expenseId}", [
                'date'                => '2026-12-05',
                'expense_category_id' => $categoryId,
                'title'               => 'Instagram Case Campaign',
                'amount'              => 1600,
                'paid_amount'         => 1600,
                'payment_method'      => 'bkash',
            ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.due_amount', 0);

        // Soft delete expense
        $deleteRes = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/finance/expenses/{$expenseId}");

        $deleteRes->assertStatus(200);
        $this->assertSoftDeleted('expenses', ['id' => $expenseId]);
    }
}
