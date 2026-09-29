<?php

namespace Tests\Feature;

use App\Models\User;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PermissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_with_permission_can_access_route()
    {
        $user = User::factory()->create();
        $role = Role::create(['name' => 'manager']);
        $permission = Permission::create(['name' => 'products.view']);
        
        $role->givePermissionTo($permission);
        $user->assignRole($role);

        $response = $this->actingAs($user)->getJson('/api/v1/products');

        $response->assertStatus(200);
    }

    public function test_admin_without_permission_is_forbidden()
    {
        $user = User::factory()->create();
        $role = Role::create(['name' => 'cashier']);
        $user->assignRole($role);

        $response = $this->actingAs($user)->getJson('/api/v1/products');

        $response->assertStatus(403);
    }
}
