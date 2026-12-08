<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Customer;
use App\Models\Location;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\AccountingService;
use App\Services\OrderService;
use App\Services\ProductStockService;
use App\Services\ReturnService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class MoneyCriticalTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\ChartOfAccountsSeeder::class);
    }

    #[Test]
    public function accounting_service_post_entry_rejects_unbalanced_entries(): void
    {
        $accountingService = new AccountingService();
        $cashAcc = Account::where('code', '1010')->first();
        $revAcc = Account::where('code', '4010')->first();

        $this->expectException(InvalidArgumentException::class);
        $accountingService->postEntry(
            entryDate: date('Y-m-d'),
            lines: [
                ['account_id' => $cashAcc->id, 'debit' => 100.00, 'credit' => 0.00],
                ['account_id' => $revAcc->id, 'debit' => 0.00, 'credit' => 50.00],
            ]
        );
    }

    #[Test]
    public function accounting_service_accepts_balanced_entries(): void
    {
        $accountingService = new AccountingService();
        $cashAcc = Account::where('code', '1010')->first();
        $revAcc = Account::where('code', '4010')->first();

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

    #[Test]
    public function concurrent_stock_deduction_prevents_overselling(): void
    {
        $location = Location::create(['name' => 'Main Hub', 'type' => 'both']);
        $product = Product::create(['name' => 'Titanium Armor Case', 'slug' => 'titanium-armor-case', 'base_price' => 2500, 'status' => 'active']);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'TIT-16P-BLK', 'price' => 2500, 'is_active' => true]);

        $stock = ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 1,
            'average_cost'       => 1500.00,
        ]);

        $stockService = app(ProductStockService::class);

        $stockService->recordMovement(
            variantId: $variant->id,
            locationId: $location->id,
            type: 'sale_out',
            quantity: 1,
            notes: 'Sale 1'
        );

        $stock->refresh();
        $this->assertEquals(0, (float) $stock->quantity);

        $this->expectException(InvalidArgumentException::class);
        $stockService->recordMovement(
            variantId: $variant->id,
            locationId: $location->id,
            type: 'sale_out',
            quantity: 1,
            notes: 'Sale 2 (Concurrent Race)'
        );
    }

    #[Test]
    public function order_service_create_order_snapshots_cost_at_sale(): void
    {
        $location = Location::create(['name' => 'Store Hub', 'type' => 'both']);
        $product = Product::create(['name' => 'MagSafe Leather Case', 'slug' => 'magsafe-leather-case', 'base_price' => 3500, 'status' => 'active']);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'MAG-16PM-TAN', 'price' => 3500, 'is_active' => true]);

        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 20,
            'average_cost'       => 1850.00,
        ]);

        $user = User::factory()->create();

        $orderService = app(OrderService::class);
        $order = $orderService->createOrder([
            'channel'          => 'online',
            'location_id'      => $location->id,
            'guest_name'       => 'Arafat Rahman',
            'guest_phone'      => '01712345678',
            'shipping_address' => ['line' => 'House 12, Dhanmondi', 'city' => 'Dhaka City', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'placed_by'        => $user->id,
            'items'            => [
                ['variant_id' => $variant->id, 'quantity' => 2],
            ],
        ]);

        $orderItem = $order->items->first();
        $this->assertNotNull($orderItem);
        $this->assertEquals(1850.00, (float) $orderItem->cost_at_sale);
    }

    #[Test]
    public function full_return_flow_restocks_inventory_and_posts_refund_ledger_entry(): void
    {
        $location = Location::create(['name' => 'Main Depot', 'type' => 'both']);
        $product = Product::create(['name' => 'Sapphire Lens Shield', 'slug' => 'sapphire-lens-shield', 'base_price' => 1500, 'status' => 'active']);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'LENS-16P-CLR', 'price' => 1500, 'is_active' => true]);

        $stock = ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 10,
            'average_cost'       => 800.00,
        ]);

        $user = User::factory()->create();
        $customer = Customer::create(['user_id' => $user->id, 'name' => 'Test Customer', 'email' => 'customer@example.com', 'phone' => '01711112222']);

        $orderService = app(OrderService::class);
        $order = $orderService->createOrder([
            'channel'          => 'online',
            'customer_id'      => $customer->id,
            'location_id'      => $location->id,
            'guest_name'       => 'Test Customer',
            'guest_phone'      => '01711112222',
            'shipping_address' => ['line' => 'Road 5, Uttara', 'city' => 'Dhaka City', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [
                ['variant_id' => $variant->id, 'quantity' => 1],
            ],
        ]);

        $orderService->updateStatus($order, 'delivered', $user->id, 'Delivered');

        $orderItem = $order->items->first();
        $returnService = app(ReturnService::class);

        $return = $returnService->request($order->fresh(), [
            ['order_item_id' => $orderItem->id, 'quantity' => 1, 'condition' => 'sellable', 'restock_location_id' => $location->id],
        ], 'Ordered wrong phone model', $customer->id);

        $this->assertEquals('requested', $return->status);

        $returnService->approve($return, $user->id);
        $this->assertEquals('approved', $return->fresh()->status);

        $stockBeforeReturn = (float) $stock->fresh()->quantity;
        $returnService->receive($return, [
            ['id' => $return->items->first()->id, 'condition' => 'sellable', 'restock_location_id' => $location->id],
        ], $user->id);

        $this->assertEquals('received', $return->fresh()->status);
        $this->assertEquals($stockBeforeReturn + 1, (float) $stock->fresh()->quantity);

        $returnService->refund($return->fresh(), 1500.00, 'cash', $user->id);
        $this->assertEquals('refunded', $return->fresh()->status);
        $this->assertDatabaseHas('expenses', ['reference_no' => "REFUND-RET-{$return->id}"]);
    }
}
