<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PermissionSeeder extends Seeder
{
    /**
     * Active e-commerce permissions for Stylish Case BD (grouped by module for the Roles checklist UI).
     */
    public const PERMISSIONS = [
        // Dashboard
        'dashboard.view',

        // Products & Inventory
        'products.view',
        'products.manage',
        'products.stock.adjust',
        'products.stock.transfer',

        // E-commerce
        'ecommerce.catalog.manage',
        'ecommerce.coupons.manage',
        'ecommerce.reviews.moderate',

        // Orders & Returns
        'orders.view',
        'orders.manage',
        'orders.refund',
        'returns.approve',
        'returns.refund',

        // Shipments & Courier
        'shipments.view',
        'shipments.manage',

        // Customers
        'customers.view',
        'customers.manage',

        // Finance & Suppliers
        'finance.expenses.manage',
        'finance.supplier_payments.manage',

        // Reports
        'reports.view',

        // System
        'locations.manage',
        'users.manage',
        'roles.manage',
        'settings.manage',
        'settings.general.manage',
        'activity_log.view',
    ];

    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create all permissions
        foreach (self::PERMISSIONS as $permission) {
            Permission::firstOrCreate([
                'name'       => $permission,
                'guard_name' => 'web',
            ]);
        }

        // Create super_admin role with all permissions
        $superAdmin = Role::firstOrCreate([
            'name'       => 'super_admin',
            'guard_name' => 'web',
        ]);
        $superAdmin->syncPermissions(self::PERMISSIONS);

        $this->command->info('✓ Seeded ' . count(self::PERMISSIONS) . ' permissions + super_admin role.');
    }
}
