-- ==========================================================================
-- Stylish Case BD (UICS) — Clean Production MySQL / MariaDB Database Dump
-- Catalog Status: 100% Blank (0 Categories, 0 Products, 0 Orders)
-- Ready for 1-Click Import in cPanel phpMyAdmin (UTF-8 / utf8mb4_unicode_ci)
-- ==========================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;


DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `migration` varchar(255) not null, `batch` integer not null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `migrations` VALUES (1, '2026_01_01_000001_create_locations_table', 1);
INSERT INTO `migrations` VALUES (2, '2026_01_01_000002_create_users_table', 1);
INSERT INTO `migrations` VALUES (3, '2026_01_01_000003_create_permission_tables', 1);
INSERT INTO `migrations` VALUES (4, '2026_01_01_000004_create_personal_access_tokens_table', 1);
INSERT INTO `migrations` VALUES (5, '2026_01_01_000005_create_jobs_table', 1);
INSERT INTO `migrations` VALUES (6, '2026_01_02_000001_create_material_categories_table', 1);
INSERT INTO `migrations` VALUES (7, '2026_01_02_000002_create_suppliers_table', 1);
INSERT INTO `migrations` VALUES (8, '2026_01_02_000003_create_materials_table', 1);
INSERT INTO `migrations` VALUES (9, '2026_01_02_000004_create_material_stock_tables', 1);
INSERT INTO `migrations` VALUES (10, '2026_01_02_000005_create_purchase_orders_tables', 1);
INSERT INTO `migrations` VALUES (11, '2026_01_03_000001_create_workers_tables', 1);
INSERT INTO `migrations` VALUES (12, '2026_01_03_000002_create_work_orders_tables', 1);
INSERT INTO `migrations` VALUES (13, '2026_01_04_000001_create_product_catalog_tables', 1);
INSERT INTO `migrations` VALUES (14, '2026_01_04_000002_create_product_inventory_tables', 1);
INSERT INTO `migrations` VALUES (15, '2026_01_05_000001_create_ecommerce_tables', 1);
INSERT INTO `migrations` VALUES (16, '2026_01_06_000001_create_marketing_tables', 1);
INSERT INTO `migrations` VALUES (17, '2026_01_07_000001_create_shipments_table', 1);
INSERT INTO `migrations` VALUES (18, '2026_01_08_000001_create_cash_register_sessions_table', 1);
INSERT INTO `migrations` VALUES (19, '2026_01_09_000002_create_finance_tables', 1);
INSERT INTO `migrations` VALUES (20, '2026_01_10_000001_create_hardening_tables', 1);
INSERT INTO `migrations` VALUES (21, '2026_07_19_000001_update_product_images_table', 1);
INSERT INTO `migrations` VALUES (22, '2026_08_10_000001_add_discount_price_to_products_table', 1);
INSERT INTO `migrations` VALUES (23, '2026_08_10_000002_add_product_variant_id_to_work_order_items_table', 1);
INSERT INTO `migrations` VALUES (24, '2026_08_15_120000_add_account_lockout_to_users_table', 1);
INSERT INTO `migrations` VALUES (25, '2026_08_15_121000_create_low_stock_alerts_table', 1);
INSERT INTO `migrations` VALUES (26, '2026_08_15_121100_add_reorder_level_to_product_variants_table', 1);
INSERT INTO `migrations` VALUES (27, '2026_08_15_123000_create_order_returns_tables', 1);
INSERT INTO `migrations` VALUES (28, '2026_08_15_130000_add_costing_fields_table', 1);
INSERT INTO `migrations` VALUES (29, '2026_08_15_140000_create_double_entry_accounting_tables', 1);
INSERT INTO `migrations` VALUES (30, '2026_08_18_140000_extend_shipments_table_for_steadfast', 1);
INSERT INTO `migrations` VALUES (31, '2026_08_18_193000_create_failed_bookings_table', 1);
INSERT INTO `migrations` VALUES (32, '2026_08_18_200000_add_courier_receivable_account', 1);
INSERT INTO `migrations` VALUES (33, '2026_08_18_201000_create_courier_remittances_table', 1);
INSERT INTO `migrations` VALUES (34, '2026_08_19_010000_add_image_url_to_product_variants_table', 1);
INSERT INTO `migrations` VALUES (35, '2026_08_19_120000_change_order_status_to_string', 1);
INSERT INTO `migrations` VALUES (36, '2026_08_21_120000_ensure_orders_status_column_is_varchar', 1);
INSERT INTO `migrations` VALUES (37, '2026_08_23_000001_add_piece_rate_fields_to_worker_attendance_table', 1);
INSERT INTO `migrations` VALUES (38, '2026_08_24_210000_update_products_status_column', 1);
INSERT INTO `migrations` VALUES (39, '2026_08_24_220000_create_new_production_system_tables', 1);
INSERT INTO `migrations` VALUES (40, '2026_08_27_200000_add_performance_indexes_to_all_tables', 1);

DROP TABLE IF EXISTS `locations`;
CREATE TABLE `locations` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `type` varchar(255) not null default 'both', `address` text, `phone` varchar(255), `is_active` tinyint(1) not null default '1', `is_default` tinyint(1) not null default '0', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `locations` VALUES (1, 'Main Store', 'both', 'Dhaka, Bangladesh', NULL, 1, 1, '2026-09-07 16:48:38', '2026-09-07 16:48:38', NULL);

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `email` varchar(255) not null, `email_verified_at` timestamp NULL DEFAULT NULL, `password` varchar(255), `phone` varchar(255), `avatar` varchar(255), `google_id` varchar(255), `status` varchar(255) not null default 'active', `last_login_at` timestamp NULL DEFAULT NULL, `remember_token` varchar(255), `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, `failed_login_attempts` integer not null default '0', `locked_until` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens` (`email` varchar(255) not null, `token` varchar(255) not null, `created_at` timestamp NULL DEFAULT NULL, primary key (`email`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (`id` varchar(255) not null, `user_id` bigint unsigned, `ip_address` varchar(255), `user_agent` text, `payload` text not null, `last_activity` integer not null, primary key (`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `guard_name` varchar(255) not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `permissions` VALUES (1, 'dashboard.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (2, 'materials.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (3, 'materials.create', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (4, 'materials.edit', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (5, 'materials.delete', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (6, 'materials.adjust_stock', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (7, 'materials.purchase_orders.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (8, 'workers.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (9, 'workers.create', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (10, 'workers.edit', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (11, 'workers.delete', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (12, 'workers.attendance.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (13, 'workers.payroll.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (14, 'production.work_orders.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (15, 'production.daily_entry.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (16, 'products.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (17, 'products.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (18, 'products.stock.adjust', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (19, 'products.stock.transfer', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (20, 'ecommerce.catalog.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (21, 'ecommerce.coupons.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (22, 'ecommerce.reviews.moderate', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (23, 'ecommerce.settings.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (24, 'pos.sell', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (25, 'pos.register.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (26, 'pos.returns.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (27, 'orders.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (28, 'orders.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (29, 'orders.refund', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (30, 'shipments.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (31, 'shipments.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (32, 'shipments.book', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (33, 'shipments.finance', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (34, 'customers.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (35, 'customers.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (36, 'finance.expenses.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (37, 'finance.supplier_payments.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (38, 'finance.payroll_payments.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (39, 'finance.reports.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (40, 'reports.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (41, 'locations.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (42, 'users.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (43, 'roles.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (44, 'settings.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (45, 'settings.integrations.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (46, 'settings.general.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (47, 'returns.approve', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (48, 'returns.refund', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');
INSERT INTO `permissions` VALUES (49, 'activity_log.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');

DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `guard_name` varchar(255) not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` VALUES (1, 'super_admin', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');

DROP TABLE IF EXISTS `model_has_permissions`;
CREATE TABLE `model_has_permissions` (`permission_id` bigint unsigned not null, `model_type` varchar(255) not null, `model_id` bigint unsigned not null, foreign key(`permission_id`) references `permissions`(`id`) on delete cascade, primary key (`permission_id`, `model_id`, `model_type`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `model_has_roles`;
CREATE TABLE `model_has_roles` (`role_id` bigint unsigned not null, `model_type` varchar(255) not null, `model_id` bigint unsigned not null, foreign key(`role_id`) references `roles`(`id`) on delete cascade, primary key (`role_id`, `model_id`, `model_type`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `model_has_roles` VALUES (1, 'App\\Models\\User', 1);

DROP TABLE IF EXISTS `role_has_permissions`;
CREATE TABLE `role_has_permissions` (`permission_id` bigint unsigned not null, `role_id` bigint unsigned not null, foreign key(`permission_id`) references `permissions`(`id`) on delete cascade, foreign key(`role_id`) references `roles`(`id`) on delete cascade, primary key (`permission_id`, `role_id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `role_has_permissions` VALUES (1, 1);
INSERT INTO `role_has_permissions` VALUES (2, 1);
INSERT INTO `role_has_permissions` VALUES (3, 1);
INSERT INTO `role_has_permissions` VALUES (4, 1);
INSERT INTO `role_has_permissions` VALUES (5, 1);
INSERT INTO `role_has_permissions` VALUES (6, 1);
INSERT INTO `role_has_permissions` VALUES (7, 1);
INSERT INTO `role_has_permissions` VALUES (8, 1);
INSERT INTO `role_has_permissions` VALUES (9, 1);
INSERT INTO `role_has_permissions` VALUES (10, 1);
INSERT INTO `role_has_permissions` VALUES (11, 1);
INSERT INTO `role_has_permissions` VALUES (12, 1);
INSERT INTO `role_has_permissions` VALUES (13, 1);
INSERT INTO `role_has_permissions` VALUES (14, 1);
INSERT INTO `role_has_permissions` VALUES (15, 1);
INSERT INTO `role_has_permissions` VALUES (16, 1);
INSERT INTO `role_has_permissions` VALUES (17, 1);
INSERT INTO `role_has_permissions` VALUES (18, 1);
INSERT INTO `role_has_permissions` VALUES (19, 1);
INSERT INTO `role_has_permissions` VALUES (20, 1);
INSERT INTO `role_has_permissions` VALUES (21, 1);
INSERT INTO `role_has_permissions` VALUES (22, 1);
INSERT INTO `role_has_permissions` VALUES (23, 1);
INSERT INTO `role_has_permissions` VALUES (24, 1);
INSERT INTO `role_has_permissions` VALUES (25, 1);
INSERT INTO `role_has_permissions` VALUES (26, 1);
INSERT INTO `role_has_permissions` VALUES (27, 1);
INSERT INTO `role_has_permissions` VALUES (28, 1);
INSERT INTO `role_has_permissions` VALUES (29, 1);
INSERT INTO `role_has_permissions` VALUES (30, 1);
INSERT INTO `role_has_permissions` VALUES (31, 1);
INSERT INTO `role_has_permissions` VALUES (32, 1);
INSERT INTO `role_has_permissions` VALUES (33, 1);
INSERT INTO `role_has_permissions` VALUES (34, 1);
INSERT INTO `role_has_permissions` VALUES (35, 1);
INSERT INTO `role_has_permissions` VALUES (36, 1);
INSERT INTO `role_has_permissions` VALUES (37, 1);
INSERT INTO `role_has_permissions` VALUES (38, 1);
INSERT INTO `role_has_permissions` VALUES (39, 1);
INSERT INTO `role_has_permissions` VALUES (40, 1);
INSERT INTO `role_has_permissions` VALUES (41, 1);
INSERT INTO `role_has_permissions` VALUES (42, 1);
INSERT INTO `role_has_permissions` VALUES (43, 1);
INSERT INTO `role_has_permissions` VALUES (44, 1);
INSERT INTO `role_has_permissions` VALUES (45, 1);
INSERT INTO `role_has_permissions` VALUES (46, 1);
INSERT INTO `role_has_permissions` VALUES (47, 1);
INSERT INTO `role_has_permissions` VALUES (48, 1);
INSERT INTO `role_has_permissions` VALUES (49, 1);

DROP TABLE IF EXISTS `personal_access_tokens`;
CREATE TABLE `personal_access_tokens` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `tokenable_type` varchar(255) not null, `tokenable_id` bigint unsigned not null, `name` varchar(255) not null, `token` varchar(255) not null, `abilities` text, `last_used_at` timestamp NULL DEFAULT NULL, `expires_at` timestamp NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `jobs`;
CREATE TABLE `jobs` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `queue` varchar(255) not null, `payload` text not null, `attempts` integer not null, `reserved_at` integer, `available_at` integer not null, `created_at` integer not null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `job_batches`;
CREATE TABLE `job_batches` (`id` varchar(255) not null, `name` varchar(255) not null, `total_jobs` integer not null, `pending_jobs` integer not null, `failed_jobs` integer not null, `failed_job_ids` text not null, `options` text, `cancelled_at` integer, `created_at` integer not null, `finished_at` integer, primary key (`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `failed_jobs`;
CREATE TABLE `failed_jobs` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `uuid` varchar(255) not null, `connection` text not null, `queue` text not null, `payload` text not null, `exception` text not null, `failed_at` timestamp not null default CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `material_categories`;
CREATE TABLE `material_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `parent_id` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`parent_id`) references `material_categories`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `suppliers`;
CREATE TABLE `suppliers` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `contact_person` varchar(255), `phone` varchar(255), `email` varchar(255), `address` text, `payment_terms` varchar(255), `is_active` tinyint(1) not null default '1', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `materials`;
CREATE TABLE `materials` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `sku` varchar(255) not null, `name` varchar(255) not null, `category_id` bigint unsigned, `unit_of_measure` varchar(255) not null default 'pcs', `reorder_level` decimal(12,2) not null default '0', `standard_cost` decimal(12,2) not null default '0', `image_path` varchar(255), `notes` text, `is_active` tinyint(1) not null default '1', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`category_id`) references `material_categories`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `material_stock`;
CREATE TABLE `material_stock` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_id` bigint unsigned not null, `location_id` bigint unsigned not null, `quantity` decimal(12,2) not null default '0', foreign key(`material_id`) references `materials`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `material_stock_movements`;
CREATE TABLE `material_stock_movements` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_id` bigint unsigned not null, `location_id` bigint unsigned not null, `type` varchar(255) not null, `quantity` decimal(12,2) not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `notes` text, `created_by` bigint unsigned, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`material_id`) references `materials`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `material_purchase_orders`;
CREATE TABLE `material_purchase_orders` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `po_number` varchar(255) not null, `supplier_id` bigint unsigned not null, `location_id` bigint unsigned not null, `status` varchar(255) not null default 'draft', `subtotal` decimal(12,2) not null default '0', `total` decimal(12,2) not null default '0', `notes` text, `created_by` bigint unsigned not null, `approved_by` bigint unsigned, `ordered_at` timestamp NULL DEFAULT NULL, `expected_at` date, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`supplier_id`) references `suppliers`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`), foreign key(`approved_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `material_purchase_order_items`;
CREATE TABLE `material_purchase_order_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_purchase_order_id` bigint unsigned not null, `material_id` bigint unsigned not null, `quantity_ordered` decimal(12,2) not null, `quantity_received` decimal(12,2) not null default '0', `unit_cost` decimal(12,2) not null, `line_total` decimal(12,2) as (quantity_ordered * unit_cost) stored, foreign key(`material_purchase_order_id`) references `material_purchase_orders`(`id`) on delete cascade, foreign key(`material_id`) references `materials`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `material_wastage`;
CREATE TABLE `material_wastage` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_id` bigint unsigned not null, `location_id` bigint unsigned not null, `quantity` decimal(12,2) not null, `reason` varchar(255) not null, `recorded_by` bigint unsigned not null, `occurred_at` timestamp not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`material_id`) references `materials`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`recorded_by`) references `users`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `worker_categories`;
CREATE TABLE `worker_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `workers`;
CREATE TABLE `workers` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `phone` varchar(255), `nid_number` varchar(255), `category_id` bigint unsigned, `location_id` bigint unsigned not null, `daily_rate` decimal(12,2) not null default '0', `salary_type` varchar(255) not null default 'daily', `status` varchar(255) not null default 'active', `joined_at` date, `notes` text, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`category_id`) references `worker_categories`(`id`) on delete set null, foreign key(`location_id`) references `locations`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `worker_attendance`;
CREATE TABLE `worker_attendance` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `location_id` bigint unsigned not null, `date` date not null, `status` varchar(255) not null default 'present', `notes` text, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `item_name` varchar(255) default 'Panjabi', `piece_count` decimal(12,2) not null default '0', `piece_rate` decimal(12,2) not null default '0', `total_earned` decimal(12,2) not null default '0', foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `worker_salary_records`;
CREATE TABLE `worker_salary_records` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `location_id` bigint unsigned not null, `period_start` date not null, `period_end` date not null, `working_days` integer not null default '0', `absent_days` integer not null default '0', `gross_salary` decimal(12,2) not null default '0', `deductions` decimal(12,2) not null default '0', `net_salary` decimal(12,2) not null default '0', `status` varchar(255) not null default 'pending', `paid_at` timestamp NULL DEFAULT NULL, `paid_by` bigint unsigned, `notes` text, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`worker_id`) references `workers`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`paid_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `work_orders`;
CREATE TABLE `work_orders` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `wo_number` varchar(255) not null, `location_id` bigint unsigned not null, `status` varchar(255) not null default 'draft', `notes` text, `created_by` bigint unsigned not null, `started_at` timestamp NULL DEFAULT NULL, `completed_at` timestamp NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `work_order_worker_assignments`;
CREATE TABLE `work_order_worker_assignments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `work_order_id` bigint unsigned not null, `worker_id` bigint unsigned not null, `assigned_at` timestamp not null default CURRENT_TIMESTAMP, `unassigned_at` timestamp NULL DEFAULT NULL, foreign key(`work_order_id`) references `work_orders`(`id`) on delete cascade, foreign key(`worker_id`) references `workers`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `work_order_material_consumption`;
CREATE TABLE `work_order_material_consumption` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `work_order_id` bigint unsigned not null, `material_id` bigint unsigned not null, `quantity_consumed` decimal(12,2) not null, `created_by` bigint unsigned not null, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`work_order_id`) references `work_orders`(`id`) on delete cascade, foreign key(`material_id`) references `materials`(`id`), foreign key(`created_by`) references `users`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `product_categories`;
CREATE TABLE `product_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `parent_id` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`parent_id`) references `product_categories`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `url` varchar(255) not null, `sort_order` integer not null default '0', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `is_primary` tinyint(1) not null default '0', foreign key(`product_id`) references `products`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `sku` varchar(255) not null, `barcode` varchar(255), `size` varchar(255), `color` varchar(255), `price` decimal(12,2), `cost_price` decimal(12,2), `weight_grams` decimal(12,2), `is_active` tinyint(1) not null default '1', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, `discount_price` decimal(12,2), `reorder_level` decimal(12,2) not null default '5', `image_url` varchar(255), foreign key(`product_id`) references `products`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `product_stock`;
CREATE TABLE `product_stock` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_variant_id` bigint unsigned not null, `location_id` bigint unsigned not null, `quantity` decimal(12,2) not null default '0', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `average_cost` decimal(12,2) not null default '0', foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `product_stock_movements`;
CREATE TABLE `product_stock_movements` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_variant_id` bigint unsigned not null, `location_id` bigint unsigned not null, `type` varchar(255) not null, `quantity` decimal(12,2) not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `notes` text, `created_by` bigint unsigned, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `customers`;
CREATE TABLE `customers` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `user_id` bigint unsigned, `name` varchar(255) not null, `email` varchar(255), `phone` varchar(255), `notes` text, `is_blocked` tinyint(1) not null default 0, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`user_id`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `customer_addresses`;
CREATE TABLE `customer_addresses` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `customer_id` bigint unsigned not null, `label` varchar(255), `recipient_name` varchar(255) not null, `phone` varchar(255) not null, `address_line` text not null, `city` varchar(255) not null, `area` varchar(255), `postcode` varchar(255), `is_default` tinyint(1) not null default '0', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`customer_id`) references `customers`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_number` varchar(255) not null, `channel` varchar(255) not null default 'online', `customer_id` bigint unsigned, `location_id` bigint unsigned, `status` varchar(255) not null default 'pending', `payment_status` varchar(255) not null default 'unpaid', `subtotal` decimal(12,2) not null default '0', `discount_total` decimal(12,2) not null default '0', `tax_total` decimal(12,2) not null default '0', `shipping_fee` decimal(12,2) not null default '0', `grand_total` decimal(12,2) not null default '0', `currency` varchar(255) not null default 'BDT', `guest_name` varchar(255), `guest_phone` varchar(255), `guest_email` varchar(255), `shipping_address` text, `notes` text, `placed_by` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, `admin_notes` text, foreign key(`customer_id`) references `customers`(`id`) on delete set null, foreign key(`location_id`) references `locations`(`id`) on delete set null, foreign key(`placed_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `sku_snapshot` varchar(255) not null, `name_snapshot` varchar(255) not null, `quantity` integer not null, `unit_price` decimal(12,2) not null, `discount` decimal(12,2) not null default '0', `line_total` decimal(12,2) not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `cost_at_sale` decimal(12,2) not null default '0', foreign key(`order_id`) references `orders`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `order_status_history`;
CREATE TABLE `order_status_history` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `from_status` varchar(255), `to_status` varchar(255) not null, `changed_by` bigint unsigned, `note` text, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`order_id`) references `orders`(`id`) on delete cascade, foreign key(`changed_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `method` varchar(255) not null, `amount` decimal(12,2) not null, `status` varchar(255) not null default 'pending', `transaction_id` varchar(255), `gateway_response` text, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`order_id`) references `orders`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `group` varchar(255) not null, `key` varchar(255) not null, `value` text, `is_encrypted` tinyint(1) not null default '0', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `code` varchar(255) not null, `type` varchar(255) not null, `value` decimal(12,2) not null, `min_order_amount` decimal(12,2) not null default '0', `usage_limit` integer, `usage_count` integer not null default '0', `starts_at` timestamp NULL DEFAULT NULL, `expires_at` timestamp NULL DEFAULT NULL, `is_active` tinyint(1) not null default '1', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `shipments`;
CREATE TABLE `shipments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `courier` varchar(255) not null, `tracking_number` varchar(255), `status` varchar(255) not null default 'pending', `courier_response` text, `shipped_at` timestamp NULL DEFAULT NULL, `delivered_at` timestamp NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `consignment_id` varchar(255), `tracking_code` varchar(255), `invoice` varchar(255), `cod_amount` decimal(12,2) not null default '0', `delivery_fee` decimal(12,2) not null default '0', `note` text, `recipient_name` varchar(255), `recipient_phone` varchar(255), `recipient_address` text, `booked_at` timestamp NULL DEFAULT NULL, `tracking_source` varchar(255) not null default 'api', `last_synced_at` timestamp NULL DEFAULT NULL, foreign key(`order_id`) references `orders`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `cash_register_sessions`;
CREATE TABLE `cash_register_sessions` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `location_id` bigint unsigned not null, `terminal_name` varchar(255) not null, `opened_by` bigint unsigned not null, `opening_balance` decimal(12,2) not null, `closing_balance_expected` decimal(12,2) not null default '0', `closing_balance_counted` decimal(12,2), `status` varchar(255) not null default 'open', `opened_at` timestamp not null default CURRENT_TIMESTAMP, `closed_at` timestamp NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`location_id`) references `locations`(`id`) on delete restrict, foreign key(`opened_by`) references `users`(`id`) on delete restrict) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `expense_categories`;
CREATE TABLE `expense_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `expenses`;
CREATE TABLE `expenses` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `expense_category_id` bigint unsigned not null, `location_id` bigint unsigned, `title` varchar(255) NULL DEFAULT NULL, `quantity` decimal(10,2) not null default 1.00, `unit_rate` decimal(12,2) NULL DEFAULT NULL, `amount` decimal(12,2) not null, `paid_amount` decimal(12,2) NULL DEFAULT NULL, `payment_method` varchar(50) not null default 'cash', `vendor_name` varchar(150) NULL DEFAULT NULL, `reference_no` varchar(100) NULL DEFAULT NULL, `date` date not null, `notes` text, `receipt_path` varchar(255), `recorded_by` bigint unsigned not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, foreign key(`expense_category_id`) references `expense_categories`(`id`) on delete restrict, foreign key(`location_id`) references `locations`(`id`) on delete restrict, foreign key(`recorded_by`) references `users`(`id`) on delete restrict) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `supplier_payments`;
CREATE TABLE `supplier_payments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `supplier_id` bigint unsigned not null, `material_purchase_order_id` bigint unsigned, `amount` decimal(12,2) not null, `method` varchar(255) not null, `paid_at` date not null, `recorded_by` bigint unsigned not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`supplier_id`) references `suppliers`(`id`) on delete restrict, foreign key(`material_purchase_order_id`) references `material_purchase_orders`(`id`) on delete set null, foreign key(`recorded_by`) references `users`(`id`) on delete restrict) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `activity_log`;
CREATE TABLE `activity_log` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `log_name` varchar(255), `description` text not null, `subject_type` varchar(255), `subject_id` bigint unsigned, `causer_type` varchar(255), `causer_id` bigint unsigned, `properties` text, `batch_uuid` varchar(255), `event` varchar(255), `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `customer_id` bigint unsigned not null, `order_id` bigint unsigned, `rating` integer not null, `comment` text, `status` varchar(255) not null default 'pending', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`customer_id`) references `customers`(`id`) on delete cascade, foreign key(`order_id`) references `orders`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `wishlists`;
CREATE TABLE `wishlists` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `customer_id` bigint unsigned not null, `product_variant_id` bigint unsigned not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`customer_id`) references `customers`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `work_order_items`;
CREATE TABLE `work_order_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `work_order_id` bigint unsigned not null, `product_id` bigint unsigned, `description` varchar(255) not null, `quantity_planned` decimal(12,2) not null, `quantity_completed` decimal(12,2) not null default '0', `product_variant_id` bigint unsigned, foreign key(`work_order_id`) references work_orders(`id`) on delete cascade on update no action, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `low_stock_alerts`;
CREATE TABLE `low_stock_alerts` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `stockable_type` varchar(255) not null, `stockable_id` bigint unsigned not null, `location_id` bigint unsigned, `triggered_at` timestamp not null, `resolved_at` timestamp NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `order_returns`;
CREATE TABLE `order_returns` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `customer_id` bigint unsigned, `status` varchar(255) not null default 'requested', `reason` text, `requested_at` timestamp not null default CURRENT_TIMESTAMP, `approved_by` bigint unsigned, `received_by` bigint unsigned, `refund_amount` decimal(12,2) not null default '0', `refund_method` varchar(255) not null default 'cash', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`order_id`) references `orders`(`id`) on delete cascade, foreign key(`customer_id`) references `customers`(`id`) on delete set null, foreign key(`approved_by`) references `users`(`id`) on delete set null, foreign key(`received_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `order_return_items`;
CREATE TABLE `order_return_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `return_id` bigint unsigned not null, `order_item_id` bigint unsigned not null, `quantity` integer not null default '1', `condition` varchar(255) not null default 'sellable', `restock_location_id` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`return_id`) references `order_returns`(`id`) on delete cascade, foreign key(`order_item_id`) references `order_items`(`id`) on delete cascade, foreign key(`restock_location_id`) references `locations`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `code` varchar(255) not null, `name` varchar(255) not null, `type` varchar(255) not null, `parent_id` bigint unsigned, `is_active` tinyint(1) not null default '1', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`parent_id`) references `accounts`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `accounts` VALUES (1, '1070', 'Courier Receivable (Steadfast)', 'asset', NULL, 1, '2026-09-07 16:48:36', '2026-09-07 16:48:36');
INSERT INTO `accounts` VALUES (2, '1010', 'Cash on Hand', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (3, '1020', 'Bank Account', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (4, '1030', 'Mobile Money (bKash/Nagad)', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (5, '1040', 'Accounts Receivable', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (6, '1050', 'Raw Material Inventory', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (7, '1060', 'Finished Goods Inventory', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (8, '2010', 'Accounts Payable (Suppliers)', 'liability', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (9, '2020', 'Accrued Payroll', 'liability', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (10, '3010', 'Owner''s Capital', 'equity', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (11, '3020', 'Retained Earnings', 'equity', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `accounts` VALUES (12, '4010', 'E-commerce Sales Revenue', 'revenue', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');
INSERT INTO `accounts` VALUES (13, '4020', 'POS Sales Revenue', 'revenue', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');
INSERT INTO `accounts` VALUES (14, '5010', 'Cost of Goods Sold (COGS)', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');
INSERT INTO `accounts` VALUES (15, '5020', 'Raw Material Consumption Expense', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');
INSERT INTO `accounts` VALUES (16, '5030', 'Factory Labor / Payroll Expense', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');
INSERT INTO `accounts` VALUES (17, '5040', 'Operating & Administrative Expense', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');
INSERT INTO `accounts` VALUES (18, '5050', 'Customer Returns & Refunds', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');

DROP TABLE IF EXISTS `journal_entries`;
CREATE TABLE `journal_entries` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `entry_number` varchar(255) not null, `entry_date` date not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `notes` text, `created_by` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`created_by`) references `users`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `journal_entry_lines`;
CREATE TABLE `journal_entry_lines` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `journal_entry_id` bigint unsigned not null, `account_id` bigint unsigned not null, `debit` decimal(12,2) not null default '0', `credit` decimal(12,2) not null default '0', `memo` varchar(255), `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`journal_entry_id`) references `journal_entries`(`id`) on delete cascade, foreign key(`account_id`) references `accounts`(`id`) on delete restrict) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `failed_bookings`;
CREATE TABLE `failed_bookings` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `courier` varchar(255) not null default 'steadfast', `error_message` text not null, `attempted_at` timestamp not null default CURRENT_TIMESTAMP, `resolved_at` timestamp NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`order_id`) references `orders`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `courier_remittances`;
CREATE TABLE `courier_remittances` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `courier` varchar(255) not null default 'steadfast', `remittance_id` varchar(255), `reference` varchar(255), `amount` decimal(12,2) not null default '0', `remittance_date` timestamp NULL DEFAULT NULL, `status` varchar(255) not null default 'completed', `raw_data` text, `journal_entry_id` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`journal_entry_id`) references `journal_entries`(`id`) on delete set null) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `sku_prefix` varchar(255), `name` varchar(255) not null, `slug` varchar(255) not null, `category_id` bigint unsigned, `brand` varchar(255), `description` text, `cost_price` decimal(12,2), `base_price` decimal(12,2) not null default '0', `tax_class` varchar(255), `status` varchar(255) not null default 'active', `is_pos_active` tinyint(1) not null default '1', `is_ecom_active` tinyint(1) not null default '1', `meta_title` varchar(255), `meta_description` text, `size_guide` text, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, `deleted_at` timestamp NULL DEFAULT NULL, `discount_price` decimal(12,2), `product_type` varchar(255) not null default 'variant', `is_featured` tinyint(1) not null default '0', foreign key(`category_id`) references product_categories(`id`) on delete set null on update no action) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `product_boms`;
CREATE TABLE `product_boms` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `material_id` bigint unsigned not null, `quantity_per_unit` decimal(10,4) not null, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade, foreign key(`material_id`) references `materials`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `worker_product_rates`;
CREATE TABLE `worker_product_rates` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `product_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `rate_per_unit` decimal(12,2) not null, `effective_from` date NULL DEFAULT NULL, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `production_contracts`;
CREATE TABLE `production_contracts` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `product_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `target_quantity` integer not null, `total_contract_price` decimal(12,2) not null, `units_completed` integer not null default '0', `status` varchar(255) not null default 'active', `start_date` date, `end_date` date, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `daily_production_entries`;
CREATE TABLE `daily_production_entries` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `entry_date` date not null, `worker_id` bigint unsigned not null, `product_id` bigint unsigned not null, `cash_advance_paid` decimal(12,2) not null default '0', `total_bill` decimal(12,2) not null default '0', `notes` text, `created_by` varchar(255), `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`product_id`) references `products`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `daily_production_entry_items`;
CREATE TABLE `daily_production_entry_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `entry_id` bigint unsigned not null, `product_variant_id` bigint unsigned not null, `quantity` integer not null, `unit_rate_used` decimal(12,2) not null default '0', `line_amount` decimal(12,2) not null default '0', `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`entry_id`) references `daily_production_entries`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `worker_ledger_entries`;
CREATE TABLE `worker_ledger_entries` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `date` date not null, `type` varchar(255) not null, `amount` decimal(12,2) not null, `running_balance` decimal(12,2) not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `created_at` timestamp NULL DEFAULT NULL, `updated_at` timestamp NULL DEFAULT NULL, foreign key(`worker_id`) references `workers`(`id`) on delete cascade) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `cache`;
CREATE TABLE `cache` (`key` varchar(255) not null, `value` text not null, `expiration` integer not null, primary key (`key`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `cache_locks`;
CREATE TABLE `cache_locks` (`key` varchar(255) not null, `owner` varchar(255) not null, `expiration` integer not null, primary key (`key`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;





-- NEW TABLE: worker_daily_logs
DROP TABLE IF EXISTS `worker_daily_logs`;
CREATE TABLE `worker_daily_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `worker_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NULL DEFAULT NULL,
  `product_variant_id` bigint unsigned NULL DEFAULT NULL,
  `product_name` varchar(255) NULL DEFAULT NULL,
  `date` date NOT NULL,
  `work_type` varchar(30) NOT NULL DEFAULT 'pieces',
  `units_completed` decimal(10,2) NOT NULL DEFAULT '0.00',
  `unit_rate` decimal(12,2) NOT NULL DEFAULT '0.00',
  `earned_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `advance_taken` decimal(12,2) NOT NULL DEFAULT '0.00',
  `running_balance` decimal(12,2) NOT NULL DEFAULT '0.00',
  `notes` text,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `worker_daily_logs_worker_id_date_index` (`worker_id`, `date`),
  CONSTRAINT `worker_daily_logs_worker_id_foreign` FOREIGN KEY (`worker_id`) REFERENCES `workers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `worker_daily_logs_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL,
  CONSTRAINT `worker_daily_logs_product_variant_id_foreign` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;





-- ==========================================================================
-- CMS PAGES TABLE (Dynamic Footer & Legal Pages)
-- ==========================================================================
DROP TABLE IF EXISTS `pages`;
CREATE TABLE `pages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `content` longtext NULL,
  `meta_title` varchar(255) NULL DEFAULT NULL,
  `meta_description` text NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `show_in_footer` tinyint(1) NOT NULL DEFAULT 1,
  `footer_section` varchar(100) NOT NULL DEFAULT 'Company',
  `sort_order` int NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pages_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `pages` (`id`, `title`, `slug`, `content`, `is_published`, `show_in_footer`, `footer_section`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'About Us', 'about', '<h1>About Stylish Case BD</h1><p>Welcome to Stylish Case BD — your trusted destination in Bangladesh for premium protective phone cases, MagSafe covers, camera lens protectors, tempered glass, and fast charging accessories.</p>', 1, 1, 'Company', 1, NOW(), NOW()),
(2, 'Contact Us', 'contact', '<h1>Contact Stylish Case BD</h1><p>Have a question about phone model compatibility or your Cash on Delivery order? Reach out to our customer care team.</p>', 1, 1, 'Company', 2, NOW(), NOW()),
(3, 'Terms & Conditions', 'terms', '<h1>Terms &amp; Conditions</h1><p>All orders on Stylish Case BD are processed in BDT via Cash on Delivery with doorstep inspection across Bangladesh.</p>', 1, 1, 'Legal', 1, NOW(), NOW()),
(4, 'Privacy Policy', 'privacy', '<h1>Privacy Policy</h1><p>Stylish Case BD protects your personal order and delivery details and never sells or rents customer information.</p>', 1, 1, 'Legal', 2, NOW(), NOW()),
(5, 'Return & Refund Policy', 'return-policy', '<h1>Return &amp; Refund Policy</h1><p>We offer hassle-free 7-day returns and model exchanges for unused mobile accessories in original packaging.</p>', 1, 1, 'Help', 1, NOW(), NOW());

-- ==========================================================================
-- SUPER ADMIN ACCOUNT (Stylish Case BD)
-- ==========================================================================
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `phone`, `avatar`, `google_id`, `status`, `last_login_at`, `remember_token`, `created_at`, `updated_at`, `deleted_at`, `failed_login_attempts`, `locked_until`) VALUES
(1, 'Super Admin', 'superadmin@stylishcase.com', NOW(), '$2y$12$6Z86msyXB9/6HsBphv/FvuJa2JPYXFyG07HcntTkfnf4/HJYdqrKO', NULL, NULL, NULL, 'active', NULL, NULL, NOW(), NOW(), NULL, 0, NULL);

-- ==========================================================================
-- CLEAN DEFAULT SETTINGS (Stylish Case BD — No Placeholder Phone/Socials)
-- ==========================================================================
INSERT INTO `settings` (`group`, `key`, `value`, `is_encrypted`, `created_at`, `updated_at`) VALUES
('general', 'store_name', 'Stylish Case BD', 0, NOW(), NOW()),
('general', 'site_name', 'Stylish Case BD', 0, NOW(), NOW()),
('general', 'currency_symbol', '৳', 0, NOW(), NOW()),
('general', 'store_address', 'Dhaka, Bangladesh', 0, NOW(), NOW()),
('general', 'announcement_bar_text', 'Nationwide Cash on Delivery · Doorstep Inspection · Premium Mobile Accessories', 0, NOW(), NOW()),
('general', 'inside_dhaka_fee', '70', 0, NOW(), NOW()),
('general', 'outside_dhaka_fee', '130', 0, NOW(), NOW()),
('general', 'free_shipping_threshold', '3000', 0, NOW(), NOW());

-- ==========================================================================
-- STARTER UNIVERSAL EXPENSE CATEGORIES
-- ==========================================================================
INSERT INTO `expense_categories` (`name`, `created_at`, `updated_at`) VALUES
('Stock & Product Purchase', NOW(), NOW()),
('Marketing & Ads', NOW(), NOW()),
('Packaging & Supplies', NOW(), NOW()),
('Courier & Delivery', NOW(), NOW()),
('Shop Rent', NOW(), NOW()),
('Utilities & Internet', NOW(), NOW()),
('Staff Salary & Allowance', NOW(), NOW()),
('Office & Miscellaneous', NOW(), NOW());

-- ==========================================================================
-- REMAINING MIGRATION RECORDS (Full Sync with backend/database/migrations)
-- ==========================================================================
INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES
('2026_09_17_170000_clean_empty_barcodes_in_product_variants_table', 2),
('2026_09_20_220000_add_is_blocked_to_customers_table', 2),
('2026_09_30_000001_create_worker_daily_logs_table', 2),
('2026_09_30_150000_add_deleted_at_to_orders_table', 2),
('2026_10_01_000000_add_deleted_at_to_multiple_tables', 2),
('2026_10_01_000001_add_pos_ecom_activation_to_products_table', 2),
('2026_10_01_000002_convert_database_charset_to_utf8mb4', 2),
('2026_10_01_000003_add_product_fields_to_worker_daily_logs_table', 2),
('2026_12_01_000001_add_daily_entry_fields_to_expenses_table', 3);

-- ==========================================================================
-- PRODUCTION UNIQUE CONSTRAINTS & PERFORMANCE INDEXES (utf8mb4-safe)
-- ==========================================================================
ALTER TABLE `users` ADD UNIQUE KEY `users_email_unique` (`email`(191)), ADD KEY `users_status_idx` (`status`(50));
ALTER TABLE `personal_access_tokens` ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`(64)), ADD KEY `personal_access_tokens_tokenable_idx` (`tokenable_type`(191), `tokenable_id`);
ALTER TABLE `permissions` ADD UNIQUE KEY `permissions_name_guard_unique` (`name`(125), `guard_name`(125));
ALTER TABLE `roles` ADD UNIQUE KEY `roles_name_guard_unique` (`name`(125), `guard_name`(125));
ALTER TABLE `products` ADD UNIQUE KEY `products_slug_unique` (`slug`(191)), ADD KEY `products_status_ecom_idx` (`status`(50), `is_ecom_active`), ADD KEY `products_category_idx` (`category_id`);
ALTER TABLE `product_variants` ADD UNIQUE KEY `product_variants_sku_unique` (`sku`(191)), ADD KEY `product_variants_product_idx` (`product_id`);
ALTER TABLE `product_stock` ADD UNIQUE KEY `product_stock_variant_loc_unique` (`product_variant_id`, `location_id`);
ALTER TABLE `product_stock_movements` ADD KEY `product_stock_movements_ref_idx` (`reference_type`(100), `reference_id`, `type`(50)), ADD KEY `product_stock_movements_variant_idx` (`product_variant_id`);
ALTER TABLE `customers` ADD KEY `customers_user_idx` (`user_id`), ADD KEY `customers_phone_idx` (`phone`(50)), ADD KEY `customers_email_idx` (`email`(191));
ALTER TABLE `orders` ADD UNIQUE KEY `orders_order_number_unique` (`order_number`(100)), ADD KEY `orders_status_created_idx` (`status`(50), `created_at`), ADD KEY `orders_payment_status_idx` (`payment_status`(50)), ADD KEY `orders_customer_idx` (`customer_id`), ADD KEY `orders_guest_phone_idx` (`guest_phone`(50)), ADD KEY `orders_guest_email_idx` (`guest_email`(191)), ADD KEY `orders_deleted_at_idx` (`deleted_at`);
ALTER TABLE `order_items` ADD KEY `order_items_order_idx` (`order_id`), ADD KEY `order_items_variant_idx` (`product_variant_id`);
ALTER TABLE `order_status_history` ADD KEY `order_status_history_order_idx` (`order_id`);
ALTER TABLE `payments` ADD KEY `payments_order_idx` (`order_id`), ADD KEY `payments_status_idx` (`status`(50));
ALTER TABLE `settings` ADD UNIQUE KEY `settings_group_key_unique` (`group`(100), `key`(100));
ALTER TABLE `coupons` ADD UNIQUE KEY `coupons_code_unique` (`code`(100));
ALTER TABLE `shipments` ADD UNIQUE KEY `shipments_order_unique` (`order_id`), ADD KEY `shipments_tracking_idx` (`tracking_number`(100)), ADD KEY `shipments_tracking_code_idx` (`tracking_code`(100)), ADD KEY `shipments_consignment_idx` (`consignment_id`(100)), ADD KEY `shipments_invoice_idx` (`invoice`(100)), ADD KEY `shipments_status_idx` (`status`(50));
ALTER TABLE `courier_remittances` ADD UNIQUE KEY `courier_remittances_remittance_unique` (`remittance_id`(100));
ALTER TABLE `order_returns` ADD KEY `order_returns_status_idx` (`status`(50));
ALTER TABLE `accounts` ADD UNIQUE KEY `accounts_code_unique` (`code`(50));
ALTER TABLE `journal_entries` ADD UNIQUE KEY `journal_entries_number_unique` (`entry_number`(100)), ADD KEY `journal_entries_ref_idx` (`reference_type`(100), `reference_id`), ADD KEY `journal_entries_date_idx` (`entry_date`);
ALTER TABLE `journal_entry_lines` ADD KEY `journal_entry_lines_entry_idx` (`journal_entry_id`), ADD KEY `journal_entry_lines_account_idx` (`account_id`);
ALTER TABLE `expenses` ADD KEY `expenses_date_idx` (`date`), ADD KEY `expenses_category_idx` (`expense_category_id`);
ALTER TABLE `wishlists` ADD UNIQUE KEY `wishlists_customer_variant_unique` (`customer_id`, `product_variant_id`);
ALTER TABLE `reviews` ADD KEY `reviews_product_status_idx` (`product_id`, `status`(50));
ALTER TABLE `activity_log` ADD KEY `activity_log_subject_idx` (`subject_type`(191), `subject_id`), ADD KEY `activity_log_created_idx` (`created_at`);
ALTER TABLE `sessions` ADD KEY `sessions_user_idx` (`user_id`), ADD KEY `sessions_last_activity_idx` (`last_activity`);

SET FOREIGN_KEY_CHECKS=1;
