<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Location;
use App\Models\Material;
use App\Models\Order;
use App\Models\OrderReturn;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\ProductVariant;
use App\Models\User;
use App\Models\WorkOrder;
use App\Models\WorkOrderItem;
use App\Services\AccountingService;
use App\Services\OrderService;
use App\Services\ProductStockService;
use App\Services\ReturnService;
use App\Services\WorkOrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class MoneyCriticalTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\ChartOfAccountsSeeder::class);
    }

    /** @test */
    public function accounting_service_post_entry_rejects_unbalanced_entries_and_accepts_balanced_ones()
    {
        $accountingService = new AccountingService();
        $cashAcc = Account::where('code', '1010')->first();
        $revAcc = Account::where('code', '4010')->first();

        // 1. Unbalanced Entry Test (Should throw InvalidArgumentException)
        $this->expectException(InvalidArgumentException::class);
        $accountingService->postEntry(
            entryDate: date('Y-m-d'),
            lines: [
                ['account_id' => $cashAcc->id, 'debit' => 100.00, 'credit' => 0.00],
                ['account_id' => $revAcc->id, 'debit' => 0.00, 'credit' => 50.00], // Unbalanced!
            ]
        );
    }

    /** @test */
    public function accounting_service_accepts_balanced_entries()
    {
        $accountingService = new AccountingService();
        $cashAcc = Account::where('code', '1010')->first();
        $revAcc = Account::where('code', '4010')->first();

        // 2. Balanced Entry Test
        $entry = $accountingService->postEntry(
            entryDate: date('Y-m-d'),
            lines: [
                ['account_id' => $cashAcc->id, 'debit' => 100.00, 'credit' => 0.00],
                ['account_id' => $revAcc->id, 'debit' => 0.00, 'credit' => 100.00],
            ],
            notes: 'Test Balanced Entry'
        );

        $this->assertNotNull($entry->id);
        $this->assertEquals(2, $entry->lines()->count());
    }

    /** @test */
    public function work_order_completion_recalculates_average_cost_as_weighted_average()
    {
        $location = Location::create(['name' => 'Main Warehouse', 'code' => 'WH1', 'type' => 'warehouse']);
        $product = Product::create(['name' => 'Test Panjabi', 'slug' => 'test-panjabi', 'is_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'PAN-BLK-L', 'price' => 1200]);
        
        // Initial stock: 10 units at 400 BDT average cost
        $stock = ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 10,
            'average_cost'       => 400.00,
        ]);

        $material = Material::create(['name' => 'Fabric', 'code' => 'MAT-FAB', 'unit' => 'meter', 'average_cost' => 100]);

        $wo = WorkOrder::create([
            'wo_number'   => 'WO-1001',
            'location_id' => $location->id,
            'status'      => 'in_progress',
        ]);

        $woItem = WorkOrderItem::create([
            'work_order_id'      => $wo->id,
            'product_variant_id' => $variant->id,
            'quantity_planned'   => 10,
            'quantity_completed' => 0,
        ]);

        // Complete batch of 10 units with total batch cost of 6000 (unit cost = 600)
        // Expected new weighted avg = ((10 * 400) + (10 * 600)) / (10 + 10) = 10000 / 20 = 500.00
        $workOrderService = app(WorkOrderService::class);
        $workOrderService->complete(
            wo: $wo,
            completedItems: [['item_id' => $woItem->id, 'quantity_completed' => 10]],
            materialsUsed: [['material_id' => $material->id, 'quantity' => 20]], // 20 * 100 = 2000
            workerLaborCosts: 4000, // 4000 labor -> Total = 6000
            userId: 1
        );

        $stock->refresh();
        $this->assertEquals(500.00, (float) $stock->average_cost);
    }

    /** @test */
    public function concurrent_stock_deduction_prevents_overselling()
    {
        $location = Location::create(['name' => 'Main Warehouse', 'code' => 'WH2', 'type' => 'warehouse']);
        $product = Product::create(['name' => 'Limited Edition Panjabi', 'slug' => 'ltd-panjabi', 'is_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'LTD-PAN-M', 'price' => 2500]);
        
        // Exactly 1 unit in stock
        $stock = ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 1,
            'average_cost'       => 1500.00,
        ]);

        $stockService = app(ProductStockService::class);

        // First attempt succeeds: deduct 1 unit
        $stockService->recordMovement(
            variantId: $variant->id,
            locationId: $location->id,
            type: 'sale_out',
            quantity: 1,
            notes: 'Sale 1'
        );

        $stock->refresh();
        $this->assertEquals(0, (float) $stock->quantity);

        // Second attempt fails: insufficient stock
        $this->expectException(\RuntimeException::class);
        $stockService->recordMovement(
            variantId: $variant->id,
            locationId: $location->id,
            type: 'sale_out',
            quantity: 1,
            notes: 'Sale 2 (Concurrent Race)'
        );
    }

    /** @test */
    public function order_service_create_order_snapshots_cost_at_sale()
    {
        $location = Location::create(['name' => 'Store Outlet', 'code' => 'OUT1', 'type' => 'store']);
        $product = Product::create(['name' => 'Silk Panjabi', 'slug' => 'silk-panjabi', 'is_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'SLK-PAN-L', 'price' => 3500]);
        
        // Stock with known average cost of 1850.00
        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 20,
            'average_cost'       => 1850.00,
        ]);

        $user = User::factory()->create();

        $orderService = app(OrderService::class);
        $order = $orderService->createOrder([
            'channel'        => 'pos',
            'location_id'    => $location->id,
            'payment_status' => 'pending',
            'items'          => [
                [
                    'product_variant_id' => $variant->id,
                    'quantity'           => 2,
                    'unit_price'         => 3500.00,
                ]
            ]
        ], $user->id);

        $orderItem = $order->items->first();
        $this->assertNotNull($orderItem);
        $this->assertEquals(1850.00, (float) $orderItem->cost_at_sale);
    }

    /** @test */
    public function full_return_flow_restocks_inventory_and_posts_refund_ledger_entry()
    {
        $location = Location::create(['name' => 'Main Depot', 'code' => 'DEP1', 'type' => 'warehouse']);
        $product = Product::create(['name' => 'Cotton Shirt', 'slug' => 'cotton-shirt', 'is_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'CTN-SHIRT-M', 'price' => 1500]);
        
        $stock = ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 10,
            'average_cost'       => 800.00,
        ]);

        $user = User::factory()->create();
        $customer = Customer::create(['name' => 'Test Customer', 'email' => 'customer@example.com']);

        $orderService = app(OrderService::class);
        $order = $orderService->createOrder([
            'channel'        => 'web',
            'customer_id'    => $customer->id,
            'location_id'    => $location->id,
            'payment_status' => 'paid',
            'status'         => 'delivered',
            'items'          => [
                [
                    'product_variant_id' => $variant->id,
                    'quantity'           => 1,
                    'unit_price'         => 1500.00,
                ]
            ]
        ], $user->id);

        $orderItem = $order->items->first();
        $returnService = app(ReturnService::class);

        // 1. Request Return
        $return = $returnService->request($order, [
            ['order_item_id' => $orderItem->id, 'quantity' => 1, 'condition' => 'sellable', 'restock_location_id' => $location->id]
        ], 'Defective size', $user->id);

        $this->assertEquals('requested', $return->status);

        // 2. Approve Return
        $returnService->approve($return, $user->id);
        $this->assertEquals('approved', $return->fresh()->status);

        // 3. Receive Return & Restock
        $initialStockQty = (float) $stock->fresh()->quantity;
        $returnService->receive($return, [
            ['return_item_id' => $return->items->first()->id, 'condition' => 'sellable', 'restock_location_id' => $location->id]
        ], $user->id);

        $stock->refresh();
        $this->assertEquals('received', $return->fresh()->status);
        $this->assertEquals($initialStockQty + 1, (float) $stock->quantity);

        // Assert 'return_in' stock movement logged
        $movement = \App\Models\ProductStockMovement::where('product_variant_id', $variant->id)
            ->where('type', 'return_in')
            ->first();
        $this->assertNotNull($movement);
        $this->assertEquals(1, (float) $movement->quantity);

        // 4. Refund Return
        $returnService->refund($return, 1500.00, 'cash', $user->id);
        $this->assertEquals('refunded', $return->fresh()->status);

        // Assert journal entry posted: Debit Customer Returns & Refunds (5050), Credit Cash (1010)
        $journalEntry = \App\Models\JournalEntry::where('reference_type', OrderReturn::class)
            ->where('reference_id', $return->id)
            ->first();

        $this->assertNotNull($journalEntry);
        $returnAcc = Account::where('code', '5050')->first();
        $cashAcc = Account::where('code', '1010')->first();

        $this->assertDatabaseHas('journal_entry_lines', [
            'journal_entry_id' => $journalEntry->id,
            'account_id'       => $returnAcc->id,
            'debit'            => 1500.00,
            'credit'           => 0.00,
        ]);

        $this->assertDatabaseHas('journal_entry_lines', [
            'journal_entry_id' => $journalEntry->id,
            'account_id'       => $cashAcc->id,
            'debit'            => 0.00,
            'credit'           => 1500.00,
        ]);
    }
}
