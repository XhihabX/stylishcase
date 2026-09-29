<?php

namespace App\Services;

use Database\Seeders\PermissionSeeder;

class PermissionService
{
    /**
     * Return all permissions grouped by module for the checklist UI.
     *
     * Groups are derived from the dot-notation permission names.
     * e.g., "materials.view" → group "materials"
     *       "production.work_orders.manage" → group "production"
     */
    public function getGrouped(): array
    {
        $groups = [];

        foreach (PermissionSeeder::PERMISSIONS as $permission) {
            $parts = explode('.', $permission);
            $group = $parts[0];

            // Human-readable group labels
            $label = match ($group) {
                'dashboard'  => 'Dashboard',
                'materials'  => 'Raw Materials',
                'workers'    => 'Workers & Labour',
                'production' => 'Production',
                'products'   => 'Products & Inventory',
                'ecommerce'  => 'E-commerce',
                'pos'        => 'POS / Physical Shop',
                'orders'     => 'Orders',
                'customers'  => 'Customers',
                'finance'    => 'Finance',
                'reports'    => 'Reports',
                'locations'  => 'Locations',
                'users'      => 'Users',
                'roles'      => 'Roles',
                'settings'   => 'Settings',
                'activity_log' => 'Activity Log',
                default      => ucfirst($group),
            };

            $groups[$group]['label']        = $label;
            $groups[$group]['permissions'][] = $permission;
        }

        return array_values($groups);
    }
}
