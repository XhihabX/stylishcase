<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PermissionSeeder extends Seeder
{
    /**
     * All 43 permissions from DATABASE_SCHEMA.md §1
     * Grouped by module for the permission checklist UI.
     */
    public const PERMISSIONS = [
        // Dashboard
        'dashboard.view',

        // Raw Materials
        'materials.view',
        'materials.create',
        'materials.edit',
        'materials.delete',
        'materials.adjust_stock',
        'materials.purchase_orders.manage',

        // Workers & Labour
        'workers.view',
        'workers.create',
        'workers.edit',
        'workers.delete',
        'workers.attendance.manage',
        'workers.payroll.manage',

        // Production
        'production.work_orders.manage',
        'production.daily_entry.manage',

        // Products & Inventory
        'products.view',
        'products.manage',
        'products.stock.adjust',
        'products.stock.transfer',

        // E-commerce
        'ecommerce.catalog.manage',
        'ecommerce.coupons.manage',
        'ecommerce.reviews.moderate',
        'ecommerce.settings.manage',

        // POS
        'pos.sell',
        'pos.register.manage',
        'pos.returns.manage',

        // Orders
        'orders.view',
        'orders.manage',
        'orders.refund',

        // Shipments
        'shipments.view',
        'shipments.manage',
        'shipments.book',
        'shipments.finance',

        // Customers
        'customers.view',
        'customers.manage',

        // Finance
        'finance.expenses.manage',
        'finance.supplier_payments.manage',
        'finance.payroll_payments.manage',
        'finance.reports.view',

        // Reports
        'reports.view',

        // System
        'locations.manage',
        'users.manage',
        'roles.manage',
        'settings.manage',
        'settings.integrations.manage',
        'settings.general.manage',
        'returns.approve',
        'returns.refund',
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
