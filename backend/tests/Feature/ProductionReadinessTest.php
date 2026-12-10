<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\JournalEntry;
use App\Models\Location;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductStock;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ProductionReadinessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\ChartOfAccountsSeeder::class);
    }

    public function test_non_super_admin_cannot_escalate_user_to_super_admin(): void
    {
        Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $managerRole = Role::firstOrCreate(['name' => 'manager', 'guard_name' => 'web']);
        $perm = Permission::firstOrCreate(['name' => 'users.manage', 'guard_name' => 'web']);
        $managerRole->givePermissionTo($perm);

        $manager = User::factory()->create(['status' => 'active']);
        $manager->assignRole($managerRole);

        $res = $this->actingAs($manager, 'sanctum')->postJson('/api/v1/users', [
            'name'     => 'Sneaky Admin',
            'email'    => 'sneaky@example.com',
            'password' => 'Password@123',
            'role'     => 'super_admin',
        ]);

        $this->assertTrue(in_array($res->status(), [403, 422], true));
        $this->assertDatabaseMissing('users', ['email' => 'sneaky@example.com']);
    }

    public function test_blocked_customer_and_storefront_token_are_strictly_restricted(): void
    {
        // 1. Blocked customer rejected on storefront login
        $blockedUser = User::factory()->create([
            'password' => Hash::make('Password@123'),
            'status'   => 'active',
        ]);
        Customer::create([
            'user_id'    => $blockedUser->id,
            'name'       => $blockedUser->name,
            'email'      => $blockedUser->email,
            'is_blocked' => true,
        ]);

        $this->postJson('/api/v1/storefront/login', [
            'email'    => $blockedUser->email,
            'password' => 'Password@123',
        ])->assertStatus(403);

        // 2. Storefront-scoped customer token cannot access admin endpoints even if user had a role
        $customerUser = User::factory()->create([
            'password' => Hash::make('Password@123'),
            'status'   => 'active',
        ]);
        $loginRes = $this->postJson('/api/v1/storefront/login', [
            'email'    => $customerUser->email,
            'password' => 'Password@123',
        ])->assertStatus(200);

        $storefrontToken = $loginRes->json('token');
        $this->withHeader('Authorization', "Bearer {$storefrontToken}")
            ->getJson('/api/v1/orders')
            ->assertStatus(403);
    }

    public function test_cod_checkout_mark_paid_idempotency_and_guest_order_tracking(): void
    {
        $location = Location::create(['name' => 'Dhaka Hub', 'type' => 'both']);
        $product = Product::create([
            'name'           => 'Carbon Kevlar Case',
            'slug'           => 'carbon-kevlar-case',
            'base_price'     => 1800,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'sku'        => 'KEV-16P-BLK',
            'size'       => 'iPhone 16 Pro',
            'color'      => 'Black',
            'price'      => 1800,
            'is_active'  => true,
        ]);
        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 5,
            'average_cost'       => 900,
        ]);

        // Place guest COD order (Inside Dhaka = ৳70 shipping, total = ৳1870)
        $checkoutRes = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Nabil Karim',
            'guest_phone'      => '01712345678',
            'guest_email'      => 'nabil@example.com',
            'customer_id'      => 99999, // spoofed customer_id must be ignored
            'shipping_address' => [
                'line'     => 'House 8, Banani',
                'city'     => 'Dhaka City',
                'division' => 'Dhaka',
                'zone'     => 'inside_dhaka',
            ],
            'payment_method' => 'cod',
            'items'          => [
                ['variant_id' => $variant->id, 'quantity' => 1],
            ],
        ]);

        $checkoutRes->assertStatus(201)
            ->assertJsonPath('data.shipping_fee', 70)
            ->assertJsonPath('data.grand_total', 1870);

        $orderId = $checkoutRes->json('data.id');
        $orderNumber = $checkoutRes->json('data.order_number');

        // Guest Order Tracking verifies Order # + Phone and hides admin_notes
        $trackRes = $this->postJson('/api/v1/storefront/track-order', [
            'order_number' => $orderNumber,
            'phone'        => '01712345678',
        ]);
        $trackRes->assertStatus(200)
            ->assertJsonPath('data.order_number', $orderNumber)
            ->assertJsonMissingPath('data.admin_notes');

        // Wrong phone rejected with 404
        $this->postJson('/api/v1/storefront/track-order', [
            'order_number' => $orderNumber,
            'phone'        => '01899999999',
        ])->assertStatus(404);

        // Super Admin marks COD order paid via /orders/{order}/pay (idempotent)
        $saRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($saRole);

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/orders/{$orderId}/pay", [
                'method'         => 'cod',
                'transaction_id' => 'COD-TEST-01',
            ])
            ->assertStatus(200);

        $this->assertEquals('paid', Order::find($orderId)->payment_status);
        $entriesAfterFirstPay = JournalEntry::where('reference_type', Order::class)
            ->where('reference_id', $orderId)
            ->count();
        $this->assertGreaterThanOrEqual(1, $entriesAfterFirstPay);

        // Second click must return 422 and NOT post duplicate revenue journal entries
        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/orders/{$orderId}/pay", [
                'method'         => 'cod',
                'transaction_id' => 'COD-TEST-02',
            ])
            ->assertStatus(422);

        $this->assertEquals(
            $entriesAfterFirstPay,
            JournalEntry::where('reference_type', Order::class)->where('reference_id', $orderId)->count()
        );
    }

    public function test_customer_forgot_and_reset_password_flow(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $user = User::factory()->create([
            'email'    => 'resetme@example.com',
            'password' => Hash::make('OldPass@123'),
            'status'   => 'active',
        ]);

        // Issue an old token to confirm reset revokes it
        $user->createToken('storefront', ['storefront']);
        $this->assertEquals(1, $user->tokens()->count());

        $this->postJson('/api/v1/storefront/forgot-password', [
            'email' => 'resetme@example.com',
        ])->assertStatus(200)->assertJson(['success' => true]);

        // Replace hashed token with a known test token to verify reset endpoint
        $knownToken = str_repeat('a', 64);
        DB::table('password_reset_tokens')->where('email', 'resetme@example.com')->update([
            'token'      => Hash::make($knownToken),
            'created_at' => now(),
        ]);

        $this->postJson('/api/v1/storefront/reset-password', [
            'email'                 => 'resetme@example.com',
            'token'                 => $knownToken,
            'password'              => 'NewStrong@999',
            'password_confirmation' => 'NewStrong@999',
        ])->assertStatus(200)->assertJson(['success' => true]);

        $this->assertTrue(Hash::check('NewStrong@999', $user->fresh()->password));
        $this->assertEquals(0, $user->fresh()->tokens()->count());
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'resetme@example.com']);
    }

    public function test_security_headers_and_coupon_rate_limit(): void
    {
        // 1. Public health endpoint must return full security headers without X-Powered-By
        $health = $this->getJson('/api/v1/health')->assertStatus(200);
        $health->assertHeader('X-Content-Type-Options', 'nosniff');
        $health->assertHeader('X-Frame-Options', 'DENY');
        $health->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');
        $health->assertHeader('Cross-Origin-Resource-Policy', 'same-site');
        $this->assertNotEmpty($health->headers->get('Permissions-Policy'));
        $this->assertFalse($health->headers->has('X-Powered-By'));

        // 2. Authenticated Bearer responses must never be cached by proxies or browser disk
        $user = User::factory()->create(['status' => 'active']);
        $token = $user->createToken('security-test', ['storefront'])->plainTextToken;

        $me = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/auth/me')
            ->assertStatus(200);

        $cacheControl = strtolower((string) $me->headers->get('Cache-Control'));
        $this->assertStringContainsString('no-store', $cacheControl);
        $this->assertStringContainsString('private', $cacheControl);
        $me->assertHeader('Pragma', 'no-cache');

        // 3. Coupon validation endpoint must throttle brute-force guesses after 15/min
        for ($i = 1; $i <= 15; $i++) {
            $res = $this->postJson('/api/v1/storefront/validate-coupon', [
                'code'     => 'GUESS' . $i,
                'subtotal' => 1000,
            ]);
            $this->assertNotEquals(429, $res->getStatusCode(), "Request {$i} was unexpectedly throttled.");
        }

        $this->postJson('/api/v1/storefront/validate-coupon', [
            'code'     => 'GUESS16',
            'subtotal' => 1000,
        ])->assertStatus(429);
    }

    public function test_product_details_returns_complementary_bundle_upsells_without_cost_price(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $location = Location::create(['name' => 'Dhaka Hub', 'code' => 'DHK-B', 'type' => 'warehouse', 'is_active' => true]);
        $catCase = ProductCategory::create(['name' => 'Phone Cases', 'slug' => 'phone-cases-bundle', 'is_active' => true]);
        $catLens = ProductCategory::create(['name' => 'Lens Protectors', 'slug' => 'lens-protectors-bundle', 'is_active' => true]);

        $mainProduct = Product::create([
            'name'           => 'iPhone 16 Pro MagSafe Case',
            'slug'           => 'iphone-16-pro-magsafe-case-bundle',
            'sku_prefix'     => 'IP16-CASE',
            'category_id'    => $catCase->id,
            'base_price'     => 850,
            'cost_price'     => 320,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $mainVariant = ProductVariant::create([
            'product_id' => $mainProduct->id,
            'sku'        => 'IP16-CASE-BLK',
            'size'       => 'iPhone 16 Pro',
            'color'      => 'Black',
            'price'      => 850,
            'cost_price' => 320,
            'is_active'  => true,
        ]);
        ProductStock::create(['product_variant_id' => $mainVariant->id, 'location_id' => $location->id, 'quantity' => 10]);

        $upsellProduct = Product::create([
            'name'           => '9H Camera Lens Shield',
            'slug'           => '9h-camera-lens-shield-bundle',
            'sku_prefix'     => 'LENS-9H',
            'category_id'    => $catLens->id,
            'base_price'     => 250,
            'cost_price'     => 75,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $upsellVariant = ProductVariant::create([
            'product_id' => $upsellProduct->id,
            'sku'        => 'LENS-9H-CLR',
            'size'       => 'iPhone 16 Pro',
            'color'      => 'Clear',
            'price'      => 250,
            'cost_price' => 75,
            'is_active'  => true,
        ]);
        ProductStock::create(['product_variant_id' => $upsellVariant->id, 'location_id' => $location->id, 'quantity' => 15]);

        $res = $this->getJson('/api/v1/storefront/products/iphone-16-pro-magsafe-case-bundle')
            ->assertStatus(200)
            ->assertJson(['success' => true]);

        $upsells = $res->json('bundle_upsells');
        $this->assertIsArray($upsells);
        $this->assertCount(1, $upsells);
        $this->assertEquals($upsellProduct->id, $upsells[0]['id']);
        $this->assertArrayNotHasKey('cost_price', $upsells[0]);
        $this->assertArrayNotHasKey('cost_price', $upsells[0]['variants'][0]);
    }
}
