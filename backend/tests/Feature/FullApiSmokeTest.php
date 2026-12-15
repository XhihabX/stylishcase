<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Location;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductStock;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class FullApiSmokeTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_public_customer_and_admin_get_endpoint_returns_non_500(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);
        $this->seed(\Database\Seeders\ChartOfAccountsSeeder::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $customerUser = User::factory()->create([
            'name'   => 'Smoke Customer',
            'email'  => 'smoke@stylishcase.test',
            'status' => 'active',
        ]);
        Customer::create([
            'user_id' => $customerUser->id,
            'name'    => 'Smoke Customer',
            'email'   => 'smoke@stylishcase.test',
            'phone'   => '01788889999',
        ]);

        $location = Location::create(['name' => 'Dhaka WH', 'code' => 'DHK-SMK', 'type' => 'warehouse', 'is_active' => true]);
        $cat = ProductCategory::create(['name' => 'Samsung Cases']);
        $product = Product::create([
            'name'           => 'Smoke Test Case',
            'slug'           => 'smoke-test-case',
            'sku_prefix'     => 'SMK',
            'category_id'    => $cat->id,
            'base_price'     => 1000,
            'discount_price' => 800,
            'cost_price'     => 400,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id'     => $product->id,
            'sku'            => 'SMK-S25-BLK',
            'size'           => 'S25 Ultra',
            'color'          => 'Black',
            'price'          => 1000,
            'discount_price' => 800,
            'cost_price'     => 400,
            'is_active'      => true,
        ]);
        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 10,
        ]);

        // Place 1 realistic order so order/report/dashboard endpoints run against real rows
        $orderId = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Smoke Customer',
            'guest_phone'      => '01788889999',
            'shipping_address' => ['line' => 'Gulshan', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201)->json('data.id');

        // 1. Public Storefront & Pages endpoints
        $publicEndpoints = [
            '/api/v1/health',
            '/api/v1/storefront/config',
            '/api/v1/storefront/categories',
            '/api/v1/storefront/products',
            '/api/v1/storefront/products?sort=newest',
            '/api/v1/storefront/products?sort=deals',
            '/api/v1/storefront/products?sort=price_asc',
            '/api/v1/storefront/products?sort=price_desc',
            "/api/v1/storefront/products?category_id={$cat->id}",
            '/api/v1/storefront/products?search=S25',
            '/api/v1/storefront/products/smoke-test-case',
            '/api/v1/pages',
        ];
        foreach ($publicEndpoints as $uri) {
            $res = $this->getJson($uri);
            $this->assertLessThan(500, $res->status(), "Public GET {$uri} crashed with {$res->status()}: " . substr($res->getContent(), 0, 300));
        }

        // 2. Customer Authenticated endpoints
        $customerEndpoints = [
            '/api/v1/storefront/customer/orders',
            '/api/v1/storefront/wishlist',
        ];
        foreach ($customerEndpoints as $uri) {
            $res = $this->actingAs($customerUser, 'sanctum')->getJson($uri);
            $this->assertLessThan(500, $res->status(), "Customer GET {$uri} crashed with {$res->status()}: " . substr($res->getContent(), 0, 300));
        }

        // 3. Every Admin GET endpoint across the entire Admin Panel
        $adminEndpoints = [
            '/api/v1/auth/me',
            '/api/v1/dashboard/summary',
            '/api/v1/dashboard/activity-feed',
            '/api/v1/locations',
            '/api/v1/locations-list',
            '/api/v1/users',
            '/api/v1/roles',
            '/api/v1/permissions',
            '/api/v1/activity-log',
            '/api/v1/activity-logs',
            '/api/v1/notifications',
            '/api/v1/suppliers',
            '/api/v1/suppliers-list',
            '/api/v1/product-categories',
            '/api/v1/products',
            "/api/v1/products/{$product->id}",
            '/api/v1/product-stock',
            '/api/v1/product-stock/movements',
            '/api/v1/orders',
            "/api/v1/orders/{$orderId}",
            '/api/v1/shipments',
            '/api/v1/shipments/failed-bookings',
            '/api/v1/shipments/finance/balance',
            '/api/v1/shipments/finance/remittances',
            '/api/v1/returns',
            '/api/v1/reviews',
            '/api/v1/customers',
            '/api/v1/finance/summary',
            '/api/v1/finance/daily-ledger',
            '/api/v1/finance/expense-categories',
            '/api/v1/finance/expenses',
            '/api/v1/finance/expenses/monthly-ledger',
            '/api/v1/finance/supplier-payments',
            '/api/v1/reports/sales',
            '/api/v1/reports/expenses',
            '/api/v1/reports/inventory-valuation',
            '/api/v1/reports/production-cost',
            '/api/v1/reports/wastage',
            '/api/v1/reports/payroll',
            '/api/v1/reports/profitability',
            '/api/v1/reports/trial-balance',
            '/api/v1/reports/income-statement',
            '/api/v1/reports/balance-sheet',
            '/api/v1/reports/cash-flow',
            '/api/v1/settings',
            '/api/v1/admin/pages',
            '/api/v1/coupons',
            '/api/v1/recycle-bin',
        ];
        foreach ($adminEndpoints as $uri) {
            $res = $this->actingAs($admin, 'sanctum')->getJson($uri);
            $this->assertLessThan(500, $res->status(), "Admin GET {$uri} crashed with {$res->status()}: " . substr($res->getContent(), 0, 300));
        }
    }
}
