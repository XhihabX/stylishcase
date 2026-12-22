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

    public function test_customer_order_history_returns_200_with_variant_and_shipment(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $location = Location::create(['name' => 'Dhaka', 'code' => 'DHK-H', 'type' => 'warehouse', 'is_active' => true]);
        $user = User::factory()->create(['status' => 'active']);
        $customer = Customer::create(['user_id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'phone' => '01711112222']);

        $product = Product::create(['name' => 'MagSafe Clear', 'slug' => 'magsafe-clear-hist', 'base_price' => 900, 'status' => 'active', 'is_ecom_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'MS-HIST-1', 'size' => 'iPhone 16', 'color' => 'Clear', 'price' => 900, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $variant->id, 'location_id' => $location->id, 'quantity' => 5]);

        $token = $user->createToken('storefront', ['storefront'])->plainTextToken;
        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/storefront/checkout', [
                'shipping_address' => ['line' => 'Banani', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
                'payment_method'   => 'cod',
                'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
            ])
            ->assertStatus(201);

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/storefront/customer/orders')
            ->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonCount(1, 'data');
    }

    public function test_checkout_idempotency_duplicate_variant_bypass_and_last_unit_reservation(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $location = Location::create(['name' => 'Dhaka', 'code' => 'DHK-I', 'type' => 'warehouse', 'is_active' => true]);
        $product = Product::create(['name' => 'Limited Case', 'slug' => 'limited-case-idem', 'base_price' => 1200, 'status' => 'active', 'is_ecom_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'LIM-01', 'price' => 1200, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $variant->id, 'location_id' => $location->id, 'quantity' => 1]);

        // 1. Duplicate variant_id bypass attempt (1 + 1 = 2 > 1 stock) must fail 422
        $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Buyer A',
            'guest_phone'      => '01722223333',
            'shipping_address' => ['line' => 'Dhanmondi', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [
                ['variant_id' => $variant->id, 'quantity' => 1],
                ['variant_id' => $variant->id, 'quantity' => 1],
            ],
        ])->assertStatus(422);

        // 2. First valid checkout with Idempotency-Key succeeds (201)
        $first = $this->withHeader('Idempotency-Key', 'idem-uuid-001')
            ->postJson('/api/v1/storefront/checkout', [
                'guest_name'       => 'Buyer A',
                'guest_phone'      => '01722223333',
                'shipping_address' => ['line' => 'Dhanmondi', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
                'payment_method'   => 'cod',
                'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
            ])
            ->assertStatus(201);
        $orderId = $first->json('data.id');

        // 3. Replaying same Idempotency-Key returns same order (200 deduplicated) instead of creating duplicate
        $this->withHeader('Idempotency-Key', 'idem-uuid-001')
            ->postJson('/api/v1/storefront/checkout', [
                'guest_name'       => 'Buyer A',
                'guest_phone'      => '01722223333',
                'shipping_address' => ['line' => 'Dhanmondi', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
                'payment_method'   => 'cod',
                'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.id', $orderId)
            ->assertJsonPath('deduplicated', true);

        // 4. Second different buyer attempting to buy the same last 1 unit must fail (422)
        $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Buyer B',
            'guest_phone'      => '01799998888',
            'shipping_address' => ['line' => 'Uttara', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(422);
    }

    public function test_order_state_machine_and_locked_order_edit_guards(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::create(['name' => 'Dhaka', 'code' => 'DHK-S', 'type' => 'warehouse', 'is_active' => true]);
        $product = Product::create(['name' => 'State Case', 'slug' => 'state-case', 'base_price' => 1000, 'status' => 'active', 'is_ecom_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'ST-01', 'price' => 1000, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $variant->id, 'location_id' => $location->id, 'quantity' => 5]);

        $orderId = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'State Buyer',
            'guest_phone'      => '01733334444',
            'shipping_address' => ['line' => 'Mirpur', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201)->json('data.id');

        // Cancel order -> terminal state
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/orders/{$orderId}/status", ['status' => 'cancelled'])
            ->assertStatus(200);

        // Invalid transition: cancelled -> shipped must be blocked (422)
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/orders/{$orderId}/status", ['status' => 'shipped'])
            ->assertStatus(422);

        // Marking cancelled order as paid must be blocked (422)
        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/orders/{$orderId}/pay", ['method' => 'cod', 'transaction_id' => 'X1'])
            ->assertStatus(422);

        // Editing a cancelled order must be blocked (422)
        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/orders/{$orderId}/update", ['discount_total' => 200])
            ->assertStatus(422);
    }

    public function test_settings_secret_masking_and_invalid_group_rejected(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        // Save a secret token
        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/settings/marketing', [
                'settings' => [
                    'facebook_capi_token' => ['value' => 'EAAGSuperSecretToken1234', 'is_encrypted' => false],
                ],
            ])
            ->assertStatus(200);

        // GET /settings must return masked value, never plaintext secret
        $res = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/settings')
            ->assertStatus(200);

        $returnedToken = $res->json('data.marketing.facebook_capi_token');
        $this->assertEquals('••••••••1234', $returnedToken);
        $this->assertStringNotContainsString('EAAGSuperSecret', (string) $returnedToken);

        // Arbitrary invalid group must be rejected (422)
        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/settings/evil_random_group', [
                'settings' => ['foo' => 'bar'],
            ])
            ->assertStatus(422);
    }

    public function test_admin_login_prevents_status_enumeration_before_password_check(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $inactiveAdmin = User::factory()->create([
            'email'    => 'inactive.staff@stylishcase.test',
            'password' => \Illuminate\Support\Facades\Hash::make('CorrectPass123'),
            'status'   => 'inactive',
        ]);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $inactiveAdmin->assignRole($superRole);

        // Wrong password on inactive staff must return 401 (never reveal inactive status via 403)
        $this->postJson('/api/v1/auth/admin/login', [
            'email'    => 'inactive.staff@stylishcase.test',
            'password' => 'WrongPassword999',
        ])->assertStatus(401);

        // Correct password on inactive staff returns 403
        $this->postJson('/api/v1/auth/admin/login', [
            'email'    => 'inactive.staff@stylishcase.test',
            'password' => 'CorrectPass123',
        ])->assertStatus(403);
    }

    public function test_change_password_enforces_strength_and_revokes_other_tokens(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create([
            'password' => \Illuminate\Support\Facades\Hash::make('OldPass123'),
            'status'   => 'active',
        ]);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $currentToken = $admin->createToken('current-device')->plainTextToken;
        $otherToken   = $admin->createToken('stolen-device')->plainTextToken;

        $this->assertEquals(2, $admin->tokens()->count());

        // Weak numeric-only password rejected (422)
        $this->withHeader('Authorization', 'Bearer ' . $currentToken)
            ->postJson('/api/v1/admin/auth/change-password', [
                'current_password'          => 'OldPass123',
                'new_password'              => '12345678',
                'new_password_confirmation' => '12345678',
            ])->assertStatus(422);

        // Strong password accepted & revokes other sessions
        $this->withHeader('Authorization', 'Bearer ' . $currentToken)
            ->postJson('/api/v1/admin/auth/change-password', [
                'current_password'          => 'OldPass123',
                'new_password'              => 'NewStrongPass99',
                'new_password_confirmation' => 'NewStrongPass99',
            ])->assertStatus(200);

        $this->assertEquals(1, $admin->fresh()->tokens()->count());
        $this->assertNotEmpty($otherToken);
    }

    public function test_order_soft_delete_preserves_items_and_blocks_paid_order_deletion(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);
        $this->seed(\Database\Seeders\ChartOfAccountsSeeder::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::create(['name' => 'Main Warehouse', 'code' => 'DHK-SD', 'type' => 'warehouse', 'is_active' => true]);
        $product = Product::create([
            'name'           => 'Soft Delete Test Case',
            'slug'           => 'soft-delete-test-case',
            'sku_prefix'     => 'SDT',
            'base_price'     => 900,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'sku'        => 'SDT-BLK',
            'size'       => 'S24 Ultra',
            'color'      => 'Black',
            'price'      => 900,
            'cost_price' => 350,
            'is_active'  => true,
        ]);
        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 5,
        ]);

        // Order 1: unpaid pending -> soft-delete allowed AND child items preserved
        $order1Id = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Pending Buyer',
            'guest_phone'      => '01744445555',
            'shipping_address' => ['line' => 'Uttara', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201)->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/orders/{$order1Id}")
            ->assertStatus(200);

        $this->assertSoftDeleted('orders', ['id' => $order1Id]);
        $this->assertDatabaseHas('order_items', ['order_id' => $order1Id]);

        // Order 2: paid order -> deletion must be blocked (422)
        $order2Id = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Paid Buyer',
            'guest_phone'      => '01755556666',
            'shipping_address' => ['line' => 'Banani', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201)->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/orders/{$order2Id}/pay", ['method' => 'cod', 'transaction_id' => 'PAID-TEST'])
            ->assertStatus(200);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/orders/{$order2Id}")
            ->assertStatus(422);
    }

    public function test_coupon_null_defaults_and_checkout_hides_cost_at_sale(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        // Creating a coupon with explicit null min_order_amount & is_active must succeed (201)
        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/coupons', [
                'code'             => 'NULLSAFE10',
                'type'             => 'percentage',
                'value'            => 10,
                'min_order_amount' => null,
                'is_active'        => null,
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.min_order_amount', 0)
            ->assertJsonPath('data.is_active', true);

        // Checkout response must NOT expose internal cost_at_sale on order items
        $location = Location::create(['name' => 'Main WH', 'code' => 'DHK-CS', 'type' => 'warehouse', 'is_active' => true]);
        $product = Product::create([
            'name'           => 'Cost Privacy Case',
            'slug'           => 'cost-privacy-case',
            'sku_prefix'     => 'CPC',
            'base_price'     => 1000,
            'cost_price'     => 400,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'sku'        => 'CPC-BLK',
            'size'       => 'S25 Ultra',
            'color'      => 'Black',
            'price'      => 1000,
            'cost_price' => 400,
            'is_active'  => true,
        ]);
        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 5,
        ]);

        $res = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Privacy Buyer',
            'guest_phone'      => '01766667777',
            'shipping_address' => ['line' => 'Dhanmondi', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201);

        $firstItem = $res->json('data.items.0');
        $this->assertArrayNotHasKey('cost_at_sale', $firstItem);
    }

    public function test_same_phone_auto_merges_only_unprocessed_orders_with_single_shipping(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::create(['name' => 'Main WH', 'code' => 'DHK-MG', 'type' => 'warehouse', 'is_active' => true]);
        $p1 = Product::create(['name' => 'Armor Case', 'slug' => 'armor-case-mg', 'base_price' => 800, 'status' => 'active', 'is_ecom_active' => true]);
        $v1 = ProductVariant::create(['product_id' => $p1->id, 'sku' => 'ARM-BLK', 'size' => 'S24 Ultra', 'color' => 'Black', 'price' => 800, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $v1->id, 'location_id' => $location->id, 'quantity' => 10]);

        $p2 = Product::create(['name' => '9H Lens Shield', 'slug' => 'lens-shield-mg', 'base_price' => 300, 'status' => 'active', 'is_ecom_active' => true]);
        $v2 = ProductVariant::create(['product_id' => $p2->id, 'sku' => 'LNS-CLR', 'size' => 'S24 Ultra', 'color' => 'Clear', 'price' => 300, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $v2->id, 'location_id' => $location->id, 'quantity' => 10]);

        // 1. Customer places first order (pending)
        $first = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Merge Buyer',
            'guest_phone'      => '01755556666',
            'shipping_address' => ['line' => 'Uttara', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $v1->id, 'quantity' => 1]],
        ])->assertStatus(201)->assertJsonPath('merged', false);

        $firstOrderId = $first->json('data.id');
        $firstShipping = (float) $first->json('data.shipping_fee');

        // 2. Same customer (using +88 format) orders a second product while Order #1 is still pending -> MUST MERGE!
        $second = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Merge Buyer',
            'guest_phone'      => '+8801755556666',
            'shipping_address' => ['line' => 'Uttara', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $v2->id, 'quantity' => 1]],
        ])->assertStatus(201)
          ->assertJsonPath('merged', true)
          ->assertJsonPath('data.id', $firstOrderId)
          ->assertJsonCount(2, 'data.items');

        // Combined subtotal 800 + 300 = 1100, single shipping fee!
        $this->assertEquals(1100.0, (float) $second->json('data.subtotal'));
        $this->assertEquals($firstShipping, (float) $second->json('data.shipping_fee'));
        $this->assertEquals(1100.0 + $firstShipping, (float) $second->json('data.grand_total'));

        // 3. Move Order #1 to processing -> subsequent order with same phone MUST NOT merge, must create Order #2
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/orders/{$firstOrderId}/status", ['status' => 'processing'])
            ->assertStatus(200);

        $third = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Merge Buyer',
            'guest_phone'      => '01755556666',
            'shipping_address' => ['line' => 'Uttara', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $v1->id, 'quantity' => 1]],
        ])->assertStatus(201)
          ->assertJsonPath('merged', false);

        $this->assertNotEquals($firstOrderId, $third->json('data.id'));
    }

    public function test_admin_can_add_product_to_order_and_filter_active_vs_delivered_by_phone(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::create(['name' => 'Main WH', 'code' => 'DHK-AD', 'type' => 'warehouse', 'is_active' => true]);
        $p1 = Product::create(['name' => 'Matte Case', 'slug' => 'matte-case-ad', 'base_price' => 700, 'status' => 'active', 'is_ecom_active' => true]);
        $v1 = ProductVariant::create(['product_id' => $p1->id, 'sku' => 'MAT-1', 'size' => 'iPhone 16', 'color' => 'Black', 'image_url' => 'products/black.jpg', 'price' => 700, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $v1->id, 'location_id' => $location->id, 'quantity' => 10]);

        $p2 = Product::create(['name' => 'Fast Charger', 'slug' => 'fast-charger-ad', 'base_price' => 1200, 'status' => 'active', 'is_ecom_active' => true]);
        $v2 = ProductVariant::create(['product_id' => $p2->id, 'sku' => 'CHG-1', 'size' => 'USB-C', 'color' => 'White', 'image_url' => 'products/white.jpg', 'price' => 1200, 'is_active' => true]);
        ProductStock::create(['product_variant_id' => $v2->id, 'location_id' => $location->id, 'quantity' => 10]);

        $orderRes = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Phone Filter Buyer',
            'guest_phone'      => '01811223344',
            'shipping_address' => ['line' => 'Mirpur', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $v1->id, 'quantity' => 1]],
        ])->assertStatus(201);

        $orderId = $orderRes->json('data.id');
        $orderNumber = $orderRes->json('data.order_number');
        $existingItemId = $orderRes->json('data.items.0.id');

        // Verify color-matched variant image is present on checkout response & track-order
        $this->assertEquals('products/black.jpg', $orderRes->json('data.items.0.variant.image_url'));

        $this->postJson('/api/v1/storefront/track-order', [
            'order_number' => $orderNumber,
            'phone'        => '01811223344',
        ])->assertStatus(200)
          ->assertJsonPath('data.items.0.image_url', 'products/black.jpg');

        // Admin adds a second product (Fast Charger) to the existing pending order via PUT /orders/{id}/update
        $updated = $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/orders/{$orderId}/update", [
                'shipping_fee'   => 70,
                'discount_total' => 0,
                'items'          => [
                    ['id' => $existingItemId, 'product_variant_id' => $v1->id, 'quantity' => 1, 'unit_price' => 700],
                    ['product_variant_id' => $v2->id, 'quantity' => 1, 'unit_price' => 1200],
                ],
            ])
            ->assertStatus(200)
            ->assertJsonCount(2, 'data.items');

        $this->assertEquals(1900.0, (float) $updated->json('data.subtotal'));
        $this->assertEquals(1970.0, (float) $updated->json('data.grand_total'));

        // Deliver the order -> must disappear from status=active and appear in status=delivered filtered by +88 phone!
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/orders/{$orderId}/status", ['status' => 'delivered'])
            ->assertStatus(200);

        $activeRes = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/orders?status=active&search=01811223344')
            ->assertStatus(200);
        $this->assertCount(0, $activeRes->json('data'));

        $deliveredRes = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/orders?status=delivered&search=%2B8801811223344')
            ->assertStatus(200);
        $this->assertCount(1, $deliveredRes->json('data'));
        $this->assertEquals($orderId, $deliveredRes->json('data.0.id'));
    }

    public function test_role_and_user_creation_login_permissions_and_soft_delete_reuse(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $superAdmin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->assignRole($superRole);

        // 1. Create a custom role with specific permissions
        $roleRes = $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/v1/roles', [
                'name'        => 'Order Moderator',
                'permissions' => ['dashboard.view', 'orders.view'],
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Order Moderator');

        $roleId = $roleRes->json('data.id');

        // 2. List roles returns 200 and includes the newly created role
        $this->actingAs($superAdmin, 'sanctum')
            ->getJson('/api/v1/roles')
            ->assertStatus(200)
            ->assertJsonFragment(['name' => 'Order Moderator']);

        // 3. Create a staff user assigned to that role
        $staffRes = $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/v1/users', [
                'name'     => 'Staff One',
                'email'    => 'staff1@stylishcasebd.com',
                'password' => 'staffpass123',
                'phone'    => '01744445555',
                'role'     => 'Order Moderator',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.email', 'staff1@stylishcasebd.com');

        $staffId = $staffRes->json('data.id');

        // 4. Staff user can log in via admin login & access permitted route (orders), blocked from unpermitted (roles)
        $loginRes = $this->postJson('/api/v1/auth/admin/login', [
            'email'    => 'staff1@stylishcasebd.com',
            'password' => 'staffpass123',
        ])->assertStatus(200);

        $staffToken = $loginRes->json('data.token');
        auth()->forgetGuards();

        $this->withHeader('Authorization', 'Bearer ' . $staffToken)
            ->getJson('/api/v1/orders')
            ->assertStatus(200);

        $this->withHeader('Authorization', 'Bearer ' . $staffToken)
            ->getJson('/api/v1/roles')
            ->assertStatus(403);

        // 5. Soft-delete staff user and recreate with the exact same email -> must succeed cleanly!
        $this->actingAs($superAdmin, 'sanctum')
            ->deleteJson("/api/v1/users/{$staffId}")
            ->assertStatus(200);

        $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/v1/users', [
                'name'     => 'Staff One Restored',
                'email'    => 'staff1@stylishcasebd.com',
                'password' => 'newpass1234',
                'role'     => 'Order Moderator',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Staff One Restored');

        // Clean check: role with assigned user cannot be deleted (409)
        $this->actingAs($superAdmin, 'sanctum')
            ->deleteJson("/api/v1/roles/{$roleId}")
            ->assertStatus(409);
    }

    public function test_phase_1_to_3_integrity_returns_images_valuation_profile_and_filters(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::firstOrCreate(['name' => 'Main Warehouse'], ['code' => 'WH-MAIN', 'type' => 'warehouse', 'is_active' => true]);
        $category = ProductCategory::create(['name' => 'MagSafe Cases', 'slug' => 'magsafe-cases-test', 'is_active' => true]);

        $product = Product::create([
            'name'           => 'Test MagSafe Case',
            'slug'           => 'test-magsafe-case',
            'category_id'    => $category->id,
            'base_price'     => 1000,
            'discount_price' => 800,
            'cost_price'     => 400,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);

        $variant = ProductVariant::create([
            'product_id'     => $product->id,
            'sku'            => 'TST-MS-01',
            'size'           => 'iPhone 16 Pro',
            'color'          => 'Forest Green',
            'price'          => 1000,
            'discount_price' => 800,
            'cost_price'     => 400,
            'is_active'      => true,
        ]);

        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 10,
            'average_cost'       => 400,
        ]);

        // 1. Blocked customer phone normalization (+88 prefix cannot bypass block)
        \App\Models\Customer::create([
            'name'       => 'Blocked Buyer',
            'phone'      => '01799887766',
            'is_blocked' => true,
        ]);

        $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Blocked Buyer',
            'guest_phone'      => '+8801799887766',
            'shipping_address' => ['line' => 'Banani', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(403);

        // 2. Product image reorder & setPrimary endpoints
        $img1 = \App\Models\ProductImage::create(['product_id' => $product->id, 'url' => 'products/a.jpg', 'is_primary' => true, 'sort_order' => 0]);
        $img2 = \App\Models\ProductImage::create(['product_id' => $product->id, 'url' => 'products/b.jpg', 'is_primary' => false, 'sort_order' => 1]);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/products/{$product->id}/images/{$img2->id}/primary")
            ->assertStatus(200);
        $this->assertTrue((bool) $img2->fresh()->is_primary);
        $this->assertFalse((bool) $img1->fresh()->is_primary);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/products/{$product->id}/images/reorder", [
                'image_ids' => [$img2->id, $img1->id],
            ])
            ->assertStatus(200);
        $this->assertEquals(0, $img2->fresh()->sort_order);
        $this->assertEquals(1, $img1->fresh()->sort_order);

        // 3. Inventory valuation uses cost (10 * 400 = 4000), NOT retail (10 * 1000 = 10000)
        $valRes = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/reports/inventory-valuation')
            ->assertStatus(200);
        $this->assertEquals(4000.0, (float) $valRes->json('data.total_value'));

        // 4. Return reject endpoint works cleanly
        $orderRes = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Valid Return Buyer',
            'guest_phone'      => '01611223344',
            'shipping_address' => ['line' => 'Uttara', 'city' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201);

        $orderId = $orderRes->json('data.id');
        $orderItemId = $orderRes->json('data.items.0.id');

        $returnOrder = \App\Models\OrderReturn::create([
            'order_id'     => $orderId,
            'status'       => 'requested',
            'reason'       => 'Changed mind',
            'requested_at' => now(),
        ]);
        \App\Models\OrderReturnItem::create([
            'return_id'           => $returnOrder->id,
            'order_item_id'       => $orderItemId,
            'quantity'            => 1,
            'condition'           => 'sellable',
            'restock_location_id' => $location->id,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/returns/{$returnOrder->id}/reject", ['notes' => 'Outside return window'])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'rejected');

        // 5. Storefront products min_price / max_price / in_stock + meta.total
        $sfRes = $this->getJson('/api/v1/storefront/products?min_price=700&max_price=900&in_stock=1')
            ->assertStatus(200);
        $this->assertGreaterThanOrEqual(1, (int) $sfRes->json('meta.total'));

        // 6. Customer profile update updates both user & customer
        $custUser = User::factory()->create(['name' => 'Old Name', 'phone' => '01700000001', 'status' => 'active']);
        $custRecord = \App\Models\Customer::create(['user_id' => $custUser->id, 'name' => 'Old Name', 'email' => $custUser->email, 'phone' => '01700000001']);
        $this->actingAs($custUser, 'sanctum')
            ->putJson('/api/v1/storefront/customer/profile', [
                'name'  => 'Updated Customer Name',
                'phone' => '01700000099',
            ])
            ->assertStatus(200);
        $this->assertEquals('Updated Customer Name', $custUser->fresh()->name);
        $this->assertEquals('01700000099', $custRecord->fresh()->phone);
    }

    public function test_dynamic_custom_variant_attributes_sync_and_clean_steadfast_address(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::firstOrCreate(['name' => 'Main Warehouse'], ['code' => 'WH-MAIN', 'type' => 'warehouse', 'is_active' => true]);
        $category = ProductCategory::create(['name' => 'Custom Shape Cases', 'slug' => 'custom-shape-cases', 'is_active' => true]);

        // 1. Create product with dynamic custom variant attributes (Model + Color + Shape)
        $createRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/products', [
                'name'           => 'Bespoke MagSafe Cover',
                'product_type'   => 'variant',
                'category_id'    => $category->id,
                'base_price'     => 950,
                'status'         => 'active',
                'is_ecom_active' => true,
                'variants'       => [
                    [
                        'size'       => 'iPhone 16 Pro / V-Shape',
                        'color'      => 'Black',
                        'attributes' => ['Phone Model' => 'iPhone 16 Pro', 'Color' => 'Black', 'Shape' => 'V-Shape'],
                        'image_url'  => 'products/v-shape-black.jpg',
                        'price'      => 950,
                        'stock'      => 5,
                    ],
                ],
            ])
            ->assertStatus(201);

        $variantId = $createRes->json('data.variants.0.id');
        $this->assertEquals('V-Shape', $createRes->json('data.variants.0.attributes.Shape'));

        // 2. Customer orders that exact variant with Outside Dhaka zone
        $orderRes = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Custom Variant Buyer',
            'guest_phone'      => '01755667788',
            'shipping_address' => [
                'line' => 'House 12, Road 4, Agrabad, Chattogram',
                'city' => 'Outside Dhaka',
                'zone' => 'outside_dhaka',
            ],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variantId, 'quantity' => 1]],
        ])->assertStatus(201);

        $orderId = $orderRes->json('data.id');
        $orderNumber = $orderRes->json('data.order_number');

        // 3. Track Order returns custom attributes label & variant image
        $this->postJson('/api/v1/storefront/track-order', [
            'order_number' => $orderNumber,
            'phone'        => '01755667788',
        ])->assertStatus(200)
          ->assertJsonPath('data.items.0.variant', 'iPhone 16 Pro · Black · V-Shape')
          ->assertJsonPath('data.items.0.image_url', 'products/v-shape-black.jpg');

        // 4. Admin Orders List includes attributes & variant image
        $adminList = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/orders?search=' . $orderNumber)
            ->assertStatus(200);
        $this->assertEquals('V-Shape', $adminList->json('data.0.items.0.variant.attributes.Shape'));
        $this->assertEquals('products/v-shape-black.jpg', $adminList->json('data.0.items.0.variant.image_url'));

        // 5. SteadfastCourier strips "Outside Dhaka" / "outside_dhaka" and sends ONLY clean address
        $capturedParams = null;
        $mockClient = \Mockery::mock(\App\Services\SteadfastApiClient::class);
        $mockClient->shouldReceive('createOrder')->once()->andReturnUsing(function ($params) use (&$capturedParams) {
            $capturedParams = $params;
            return ['consignment' => ['consignment_id' => 'SF12345', 'tracking_code' => 'TRK999', 'delivery_fee' => 130]];
        });

        $orderModel = \App\Models\Order::findOrFail($orderId);
        $courier = new \App\Couriers\SteadfastCourier($mockClient);
        $courier->createShipment($orderModel);

        $this->assertEquals('House 12, Road 4, Agrabad, Chattogram', $capturedParams['recipient_address']);
        $this->assertStringNotContainsStringIgnoringCase('outside dhaka', $capturedParams['recipient_address']);
        $this->assertStringNotContainsStringIgnoringCase('outside_dhaka', $capturedParams['recipient_address']);
    }

    public function test_launch_hardening_og_preview_bd_phone_capi_steadfast_and_trashed_order_images(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        $location = Location::firstOrCreate(['name' => 'Main Warehouse'], ['code' => 'WH-MAIN', 'type' => 'warehouse', 'is_active' => true]);
        $category = ProductCategory::create(['name' => 'Launch Cases', 'slug' => 'launch-cases', 'is_active' => true]);

        $product = Product::create([
            'name'           => 'Titanium Armor MagSafe Case',
            'slug'           => 'titanium-armor-magsafe',
            'category_id'    => $category->id,
            'base_price'     => 1500,
            'discount_price' => 1150,
            'cost_price'     => 500,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);

        \App\Models\ProductImage::create([
            'product_id' => $product->id,
            'url'        => 'products/titanium-armor.jpg',
            'is_primary' => true,
            'sort_order' => 1,
        ]);

        $variant = ProductVariant::create([
            'product_id'     => $product->id,
            'sku'            => 'TITAN-BLK',
            'size'           => 'iPhone 16 Pro',
            'color'          => 'Black',
            'attributes'     => ['Phone Model' => 'iPhone 16 Pro', 'Color' => 'Black'],
            'image_url'      => 'products/titanium-armor-blk.jpg',
            'price'          => 1500,
            'discount_price' => 1150,
            'is_active'      => true,
        ]);

        ProductStock::create([
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 25,
        ]);

        // 1. Dynamic OpenGraph preview returns real product title, image & BDT price
        $ogRes = $this->get('/api/v1/og/products/titanium-armor-magsafe')->assertStatus(200);
        $ogRes->assertSee('Titanium Armor MagSafe Case', false);
        $ogRes->assertSee('titanium-armor.jpg', false);
        $ogRes->assertSee('1150.00', false);
        $ogRes->assertSee('BDT', false);

        // 2. Backend BD phone regex & max qty cap reject junk/DoS payloads
        $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Bot',
            'guest_phone'      => '12345',
            'shipping_address' => ['line' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(422);

        $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'DoS Attacker',
            'guest_phone'      => '01712345678',
            'shipping_address' => ['line' => 'Dhaka', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 15]],
        ])->assertStatus(422);

        // 3. Valid BD phone (+88 format) succeeds, merges cleanly without leaking guest_email & emits distinct meta_event_id
        $first = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'First Buyer',
            'guest_phone'      => '+8801712345678',
            'guest_email'      => 'private-victim@example.com',
            'shipping_address' => ['line' => 'House 7, Banani', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201);

        $firstOrderId = $first->json('data.id');
        $this->assertEquals("order_{$firstOrderId}_purchase", $first->json('data.meta_event_id'));

        $second = $this->postJson('/api/v1/storefront/checkout', [
            'guest_name'       => 'Second Check',
            'guest_phone'      => '01712345678',
            'shipping_address' => ['line' => 'House 7, Banani', 'zone' => 'inside_dhaka'],
            'payment_method'   => 'cod',
            'items'            => [['variant_id' => $variant->id, 'quantity' => 1]],
        ])->assertStatus(201)
          ->assertJsonPath('merged', true);

        $this->assertArrayNotHasKey('guest_email', $second->json('data'));
        $this->assertStringContainsString("order_{$firstOrderId}_merge_", (string) $second->json('data.meta_event_id'));
        $this->assertEquals(1150.0, (float) $second->json('data.meta_event_value'));

        // 4. MetaCapiService normalizes BD phone to E.164 (8801...)
        $capi = app(\App\Services\MetaCapiService::class);
        $this->assertEquals('8801712345678', $capi->normalizePhoneForMeta('01712345678'));
        $this->assertEquals('8801712345678', $capi->normalizePhoneForMeta('+880 1712-345678'));

        // 5. Steadfast phone sanitizer & Bearer token webhook authentication
        $this->assertEquals('01712345678', \App\Services\SteadfastApiClient::sanitizeBdPhone('+8801712345678'));
        $this->assertEquals('01712345678', \App\Services\SteadfastApiClient::sanitizeBdPhone('8801712345678'));

        config(['services.steadfast.webhook_secret' => 'test-bearer-secret-123']);
        $this->withHeader('Authorization', 'Bearer test-bearer-secret-123')
            ->postJson('/api/v1/webhooks/courier/steadfast', ['consignment_id' => 'NONEXISTENT', 'status' => 'delivered'])
            ->assertStatus(200);

        // 6. Soft-deleted variant/product STILL shows its image in Admin Orders List (withTrashed)
        $variant->delete();
        $adminOrders = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/orders?search=' . $first->json('data.order_number'))
            ->assertStatus(200);
        $this->assertEquals('products/titanium-armor-blk.jpg', $adminOrders->json('data.0.items.0.variant.image_url'));
    }

    public function test_subcategory_image_and_active_product_count_filtering(): void
    {
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $admin = User::factory()->create(['status' => 'active']);
        $superRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $admin->assignRole($superRole);

        // 1. Create Main Category + 3 Subcategories (iPhone 12 empty, iPhone 16 & iPhone 17 populated)
        $parent = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/product-categories', ['name' => 'iPhone Case Test'])
            ->assertStatus(201)
            ->json('data');

        $sub12 = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/product-categories', ['name' => 'iPhone 12', 'parent_id' => $parent['id']])
            ->assertStatus(201)
            ->json('data');

        $sub16 = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/product-categories', ['name' => 'iPhone 16', 'parent_id' => $parent['id'], 'image_url' => '/storage/categories/ip16.webp'])
            ->assertStatus(201)
            ->json('data');

        $sub17 = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/product-categories', ['name' => 'iPhone 17', 'parent_id' => $parent['id']])
            ->assertStatus(201)
            ->json('data');

        // 2. Add active products only to iPhone 16 and iPhone 17 (leave iPhone 12 empty)
        Product::create([
            'name' => 'iPhone 16 MagSafe Case',
            'slug' => 'iphone-16-magsafe-subcat-test',
            'category_id' => $sub16['id'],
            'base_price' => 1100,
            'status' => 'active',
            'is_ecom_active' => true,
        ]);
        Product::create([
            'name' => 'iPhone 17 Titanium Case',
            'slug' => 'iphone-17-titanium-subcat-test',
            'category_id' => $sub17['id'],
            'base_price' => 1300,
            'status' => 'active',
            'is_ecom_active' => true,
        ]);
        \Illuminate\Support\Facades\Cache::forget('nav_categories');

        // 3. Storefront categories API returns accurate active_products_count & image_url
        $catRes = $this->getJson('/api/v1/storefront/categories')->assertStatus(200);
        $parentRow = collect($catRes->json('data'))->firstWhere('id', $parent['id']);
        $this->assertNotNull($parentRow);
        $children = collect($parentRow['children']);

        $this->assertEquals(0, $children->firstWhere('id', $sub12['id'])['active_products_count']);
        $this->assertEquals(1, $children->firstWhere('id', $sub16['id'])['active_products_count']);
        $this->assertEquals('/storage/categories/ip16.webp', $children->firstWhere('id', $sub16['id'])['image_url']);
        $this->assertEquals(1, $children->firstWhere('id', $sub17['id'])['active_products_count']);

        // 4. Parent category filter returns both child products; child filter returns only that model's product
        $allRes = $this->getJson('/api/v1/storefront/products?category_id=' . $parent['id'])->assertStatus(200);
        $this->assertCount(2, $allRes->json('data'));

        $only17 = $this->getJson('/api/v1/storefront/products?category_id=' . $sub17['id'])->assertStatus(200);
        $this->assertCount(1, $only17->json('data'));
        $this->assertEquals('iPhone 17 Titanium Case', $only17->json('data.0.name'));
    }
}
