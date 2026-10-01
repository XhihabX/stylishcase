SET FOREIGN_KEY_CHECKS=0;

DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `migration` varchar(255) not null, `batch` integer not null);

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
CREATE TABLE `locations` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `type` varchar(255) not null default 'both', `address` text, `phone` varchar(255), `is_active` tinyint(1) not null default '1', `is_default` tinyint(1) not null default '0', `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp);

INSERT INTO `locations` VALUES (1, 'Main Store', 'both', 'Dhaka, Bangladesh', NULL, 1, 1, '2026-09-07 16:48:38', '2026-09-07 16:48:38', NULL);

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `email` varchar(255) not null, `email_verified_at` timestamp, `password` varchar(255), `phone` varchar(255), `avatar` varchar(255), `google_id` varchar(255), `status` varchar(255) not null default 'active', `last_login_at` timestamp, `remember_token` varchar(255), `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, `failed_login_attempts` integer not null default '0', `locked_until` timestamp);

INSERT INTO `users` VALUES (1, 'Super Admin', 'admin@yourdomain.com', '2026-09-07 16:48:39', '$2y$12$GDJVTEk.uRQwnOO6wk606urf4x5SbSOvzjZRS9MSh0EVz5DpSYB5a', NULL, NULL, NULL, 'active', '2026-09-07 17:17:56', NULL, '2026-09-07 16:48:39', '2026-09-07 17:17:56', NULL, 0, NULL);
INSERT INTO `users` VALUES (2, 'Super Admin', 'admin@mirfashion.com', NULL, '$2y$12$GDJVTEk.uRQwnOO6wk606urf4x5SbSOvzjZRS9MSh0EVz5DpSYB5a', NULL, NULL, NULL, 'active', '2026-09-18 23:51:27', NULL, '2026-09-08 03:43:49', '2026-09-18 23:51:27', NULL, 0, NULL);
INSERT INTO `users` VALUES (3, 'Super Admin', 'admin@mirhost.xyz', NULL, '$2y$12$GDJVTEk.uRQwnOO6wk606urf4x5SbSOvzjZRS9MSh0EVz5DpSYB5a', NULL, NULL, NULL, 'active', NULL, NULL, '2026-09-08 03:43:50', '2026-09-08 03:43:50', NULL, 0, NULL);

DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens` (`email` varchar(255) not null, `token` varchar(255) not null, `created_at` timestamp, primary key (`email`));


DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (`id` varchar(255) not null, `user_id` bigint unsigned, `ip_address` varchar(255), `user_agent` text, `payload` text not null, `last_activity` integer not null, primary key (`id`));


DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `guard_name` varchar(255) not null, `created_at` timestamp, `updated_at` timestamp);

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
CREATE TABLE `roles` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `guard_name` varchar(255) not null, `created_at` timestamp, `updated_at` timestamp);

INSERT INTO `roles` VALUES (1, 'super_admin', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');

DROP TABLE IF EXISTS `model_has_permissions`;
CREATE TABLE `model_has_permissions` (`permission_id` bigint unsigned not null, `model_type` varchar(255) not null, `model_id` bigint unsigned not null, foreign key(`permission_id`) references `permissions`(`id`) on delete cascade, primary key (`permission_id`, `model_id`, `model_type`));


DROP TABLE IF EXISTS `model_has_roles`;
CREATE TABLE `model_has_roles` (`role_id` bigint unsigned not null, `model_type` varchar(255) not null, `model_id` bigint unsigned not null, foreign key(`role_id`) references `roles`(`id`) on delete cascade, primary key (`role_id`, `model_id`, `model_type`));

INSERT INTO `model_has_roles` VALUES (1, 'App\\Models\\User', 1);

DROP TABLE IF EXISTS `role_has_permissions`;
CREATE TABLE `role_has_permissions` (`permission_id` bigint unsigned not null, `role_id` bigint unsigned not null, foreign key(`permission_id`) references `permissions`(`id`) on delete cascade, foreign key(`role_id`) references `roles`(`id`) on delete cascade, primary key (`permission_id`, `role_id`));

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
CREATE TABLE `personal_access_tokens` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `tokenable_type` varchar(255) not null, `tokenable_id` bigint unsigned not null, `name` varchar(255) not null, `token` varchar(255) not null, `abilities` text, `last_used_at` timestamp, `expires_at` timestamp, `created_at` timestamp, `updated_at` timestamp);

INSERT INTO `personal_access_tokens` VALUES (1, 'App\\Models\\User', 1, 'admin-panel', '4944502b77c6e2be9ffe74505467020b3028dceeec12c97c266dfc02066d0db5', '["*"]', '2026-09-07 17:16:58', NULL, '2026-09-07 17:15:37', '2026-09-07 17:16:58');
INSERT INTO `personal_access_tokens` VALUES (2, 'App\\Models\\User', 1, 'admin-panel', '89b7339e0b87e5870f3f84d768c34641c243d22b6170bae1a060897c3c412af3', '["*"]', '2026-09-07 18:21:26', NULL, '2026-09-07 17:17:56', '2026-09-07 18:21:26');
INSERT INTO `personal_access_tokens` VALUES (3, 'App\\Models\\User', 2, 'admin-panel', '1eef30943c1cd370403ca0b412c4cb368c14569d7c089c6d31b40263d3f650d5', '["*"]', NULL, NULL, '2026-09-18 23:29:07', '2026-09-18 23:29:07');
INSERT INTO `personal_access_tokens` VALUES (4, 'App\\Models\\User', 2, 'admin-panel', 'c72a90eccf50299fd771c40a9d07d3e652602eb886905bfef2f4d8b97757ebea', '["*"]', NULL, NULL, '2026-09-18 23:51:27', '2026-09-18 23:51:27');

DROP TABLE IF EXISTS `jobs`;
CREATE TABLE `jobs` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `queue` varchar(255) not null, `payload` text not null, `attempts` integer not null, `reserved_at` integer, `available_at` integer not null, `created_at` integer not null);


DROP TABLE IF EXISTS `job_batches`;
CREATE TABLE `job_batches` (`id` varchar(255) not null, `name` varchar(255) not null, `total_jobs` integer not null, `pending_jobs` integer not null, `failed_jobs` integer not null, `failed_job_ids` text not null, `options` text, `cancelled_at` integer, `created_at` integer not null, `finished_at` integer, primary key (`id`));


DROP TABLE IF EXISTS `failed_jobs`;
CREATE TABLE `failed_jobs` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `uuid` varchar(255) not null, `connection` text not null, `queue` text not null, `payload` text not null, `exception` text not null, `failed_at` timestamp not null default CURRENT_TIMESTAMP);


DROP TABLE IF EXISTS `material_categories`;
CREATE TABLE `material_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `parent_id` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, foreign key(`parent_id`) references `material_categories`(`id`) on delete set null);


DROP TABLE IF EXISTS `suppliers`;
CREATE TABLE `suppliers` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `contact_person` varchar(255), `phone` varchar(255), `email` varchar(255), `address` text, `payment_terms` varchar(255), `is_active` tinyint(1) not null default '1', `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp);


DROP TABLE IF EXISTS `materials`;
CREATE TABLE `materials` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `sku` varchar(255) not null, `name` varchar(255) not null, `category_id` bigint unsigned, `unit_of_measure` varchar(255) not null default 'pcs', `reorder_level` numeric not null default '0', `standard_cost` numeric not null default '0', `image_path` varchar(255), `notes` text, `is_active` tinyint(1) not null default '1', `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, foreign key(`category_id`) references `material_categories`(`id`) on delete set null);


DROP TABLE IF EXISTS `material_stock`;
CREATE TABLE `material_stock` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_id` bigint unsigned not null, `location_id` bigint unsigned not null, `quantity` numeric not null default '0', foreign key(`material_id`) references `materials`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`) on delete cascade);


DROP TABLE IF EXISTS `material_stock_movements`;
CREATE TABLE `material_stock_movements` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_id` bigint unsigned not null, `location_id` bigint unsigned not null, `type` varchar(255) not null, `quantity` numeric not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `notes` text, `created_by` bigint unsigned, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`material_id`) references `materials`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `material_purchase_orders`;
CREATE TABLE `material_purchase_orders` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `po_number` varchar(255) not null, `supplier_id` bigint unsigned not null, `location_id` bigint unsigned not null, `status` varchar(255) not null default 'draft', `subtotal` numeric not null default '0', `total` numeric not null default '0', `notes` text, `created_by` bigint unsigned not null, `approved_by` bigint unsigned, `ordered_at` timestamp, `expected_at` date, `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, foreign key(`supplier_id`) references `suppliers`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`), foreign key(`approved_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `material_purchase_order_items`;
CREATE TABLE `material_purchase_order_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_purchase_order_id` bigint unsigned not null, `material_id` bigint unsigned not null, `quantity_ordered` numeric not null, `quantity_received` numeric not null default '0', `unit_cost` numeric not null, `line_total` numeric as (quantity_ordered * unit_cost) stored, foreign key(`material_purchase_order_id`) references `material_purchase_orders`(`id`) on delete cascade, foreign key(`material_id`) references `materials`(`id`));


DROP TABLE IF EXISTS `material_wastage`;
CREATE TABLE `material_wastage` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `material_id` bigint unsigned not null, `location_id` bigint unsigned not null, `quantity` numeric not null, `reason` varchar(255) not null, `recorded_by` bigint unsigned not null, `occurred_at` timestamp not null, `created_at` timestamp, `updated_at` timestamp, foreign key(`material_id`) references `materials`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`recorded_by`) references `users`(`id`));


DROP TABLE IF EXISTS `worker_categories`;
CREATE TABLE `worker_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `created_at` timestamp, `updated_at` timestamp);


DROP TABLE IF EXISTS `workers`;
CREATE TABLE `workers` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `phone` varchar(255), `nid_number` varchar(255), `category_id` bigint unsigned, `location_id` bigint unsigned not null, `daily_rate` numeric not null default '0', `salary_type` varchar(255) not null default 'daily', `status` varchar(255) not null default 'active', `joined_at` date, `notes` text, `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, foreign key(`category_id`) references `worker_categories`(`id`) on delete set null, foreign key(`location_id`) references `locations`(`id`));


DROP TABLE IF EXISTS `worker_attendance`;
CREATE TABLE `worker_attendance` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `location_id` bigint unsigned not null, `date` date not null, `status` varchar(255) not null default 'present', `notes` text, `created_at` timestamp, `updated_at` timestamp, `item_name` varchar(255) default 'Panjabi', `piece_count` numeric not null default '0', `piece_rate` numeric not null default '0', `total_earned` numeric not null default '0', foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`));


DROP TABLE IF EXISTS `worker_salary_records`;
CREATE TABLE `worker_salary_records` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `location_id` bigint unsigned not null, `period_start` date not null, `period_end` date not null, `working_days` integer not null default '0', `absent_days` integer not null default '0', `gross_salary` numeric not null default '0', `deductions` numeric not null default '0', `net_salary` numeric not null default '0', `status` varchar(255) not null default 'pending', `paid_at` timestamp, `paid_by` bigint unsigned, `notes` text, `created_at` timestamp, `updated_at` timestamp, foreign key(`worker_id`) references `workers`(`id`), foreign key(`location_id`) references `locations`(`id`), foreign key(`paid_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `work_orders`;
CREATE TABLE `work_orders` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `wo_number` varchar(255) not null, `location_id` bigint unsigned not null, `status` varchar(255) not null default 'draft', `notes` text, `created_by` bigint unsigned not null, `started_at` timestamp, `completed_at` timestamp, `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`));


DROP TABLE IF EXISTS `work_order_worker_assignments`;
CREATE TABLE `work_order_worker_assignments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `work_order_id` bigint unsigned not null, `worker_id` bigint unsigned not null, `assigned_at` timestamp not null default CURRENT_TIMESTAMP, `unassigned_at` timestamp, foreign key(`work_order_id`) references `work_orders`(`id`) on delete cascade, foreign key(`worker_id`) references `workers`(`id`));


DROP TABLE IF EXISTS `work_order_material_consumption`;
CREATE TABLE `work_order_material_consumption` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `work_order_id` bigint unsigned not null, `material_id` bigint unsigned not null, `quantity_consumed` numeric not null, `created_by` bigint unsigned not null, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`work_order_id`) references `work_orders`(`id`) on delete cascade, foreign key(`material_id`) references `materials`(`id`), foreign key(`created_by`) references `users`(`id`));


DROP TABLE IF EXISTS `product_categories`;
CREATE TABLE `product_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `parent_id` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, foreign key(`parent_id`) references `product_categories`(`id`) on delete set null);

INSERT INTO `product_categories` VALUES (1, 'Panjabi', NULL, '2026-09-20 06:46:51', '2026-09-20 06:46:51');
INSERT INTO `product_categories` VALUES (2, 'Wallet', NULL, '2026-09-20 06:46:51', '2026-09-20 06:46:51');
INSERT INTO `product_categories` VALUES (3, 'Embroidered Panjabi', 1, '2026-09-20 06:46:51', '2026-09-20 06:46:51');
INSERT INTO `product_categories` VALUES (4, 'Cotton Panjabi', 1, '2026-09-20 06:46:51', '2026-09-20 06:46:51');
INSERT INTO `product_categories` VALUES (5, 'Silk Panjabi', 1, '2026-09-20 06:46:51', '2026-09-20 06:46:51');
INSERT INTO `product_categories` VALUES (6, 'Leather Wallet', 2, '2026-09-20 06:46:51', '2026-09-20 06:46:51');
INSERT INTO `product_categories` VALUES (7, 'Card Holder', 2, '2026-09-20 06:46:51', '2026-09-20 06:46:51');

DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `url` varchar(255) not null, `sort_order` integer not null default '0', `created_at` timestamp, `updated_at` timestamp, `is_primary` tinyint(1) not null default '0', foreign key(`product_id`) references `products`(`id`) on delete cascade);


DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `sku` varchar(255) not null, `barcode` varchar(255), `size` varchar(255), `color` varchar(255), `price` numeric, `cost_price` numeric, `weight_grams` numeric, `is_active` tinyint(1) not null default '1', `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, `discount_price` numeric, `reorder_level` numeric not null default '5', `image_url` varchar(255), foreign key(`product_id`) references `products`(`id`) on delete cascade);


DROP TABLE IF EXISTS `product_stock`;
CREATE TABLE `product_stock` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_variant_id` bigint unsigned not null, `location_id` bigint unsigned not null, `quantity` numeric not null default '0', `created_at` timestamp, `updated_at` timestamp, `average_cost` numeric not null default '0', foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`));


DROP TABLE IF EXISTS `product_stock_movements`;
CREATE TABLE `product_stock_movements` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_variant_id` bigint unsigned not null, `location_id` bigint unsigned not null, `type` varchar(255) not null, `quantity` numeric not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `notes` text, `created_by` bigint unsigned, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade, foreign key(`location_id`) references `locations`(`id`), foreign key(`created_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `customers`;
CREATE TABLE `customers` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `user_id` bigint unsigned, `name` varchar(255) not null, `email` varchar(255), `phone` varchar(255), `notes` text, `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, is_blocked TINYINT(1) DEFAULT 0, foreign key(`user_id`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `customer_addresses`;
CREATE TABLE `customer_addresses` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `customer_id` bigint unsigned not null, `label` varchar(255), `recipient_name` varchar(255) not null, `phone` varchar(255) not null, `address_line` text not null, `city` varchar(255) not null, `area` varchar(255), `postcode` varchar(255), `is_default` tinyint(1) not null default '0', `created_at` timestamp, `updated_at` timestamp, foreign key(`customer_id`) references `customers`(`id`) on delete cascade);


DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_number` varchar(255) not null, `channel` varchar(255) not null default 'online', `customer_id` bigint unsigned, `location_id` bigint unsigned, `status` varchar(255) not null default 'pending', `payment_status` varchar(255) not null default 'unpaid', `subtotal` numeric not null default '0', `discount_total` numeric not null default '0', `tax_total` numeric not null default '0', `shipping_fee` numeric not null default '0', `grand_total` numeric not null default '0', `currency` varchar(255) not null default 'BDT', `guest_name` varchar(255), `guest_phone` varchar(255), `guest_email` varchar(255), `shipping_address` text, `notes` text, `placed_by` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, `admin_notes` text, foreign key(`customer_id`) references `customers`(`id`) on delete set null, foreign key(`location_id`) references `locations`(`id`) on delete set null, foreign key(`placed_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `sku_snapshot` varchar(255) not null, `name_snapshot` varchar(255) not null, `quantity` integer not null, `unit_price` numeric not null, `discount` numeric not null default '0', `line_total` numeric not null, `created_at` timestamp, `updated_at` timestamp, `cost_at_sale` numeric not null default '0', foreign key(`order_id`) references `orders`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete set null);


DROP TABLE IF EXISTS `order_status_history`;
CREATE TABLE `order_status_history` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `from_status` varchar(255), `to_status` varchar(255) not null, `changed_by` bigint unsigned, `note` text, `created_at` timestamp not null default CURRENT_TIMESTAMP, foreign key(`order_id`) references `orders`(`id`) on delete cascade, foreign key(`changed_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `method` varchar(255) not null, `amount` numeric not null, `status` varchar(255) not null default 'pending', `transaction_id` varchar(255), `gateway_response` text, `created_at` timestamp, `updated_at` timestamp, foreign key(`order_id`) references `orders`(`id`) on delete cascade);


DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `group` varchar(255) not null, `key` varchar(255) not null, `value` text, `is_encrypted` tinyint(1) not null default '0', `created_at` timestamp, `updated_at` timestamp);


DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `code` varchar(255) not null, `type` varchar(255) not null, `value` numeric not null, `min_order_amount` numeric not null default '0', `usage_limit` integer, `usage_count` integer not null default '0', `starts_at` timestamp, `expires_at` timestamp, `is_active` tinyint(1) not null default '1', `created_at` timestamp, `updated_at` timestamp);


DROP TABLE IF EXISTS `shipments`;
CREATE TABLE `shipments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `courier` varchar(255) not null, `tracking_number` varchar(255), `status` varchar(255) not null default 'pending', `courier_response` text, `shipped_at` timestamp, `delivered_at` timestamp, `created_at` timestamp, `updated_at` timestamp, `consignment_id` varchar(255), `tracking_code` varchar(255), `invoice` varchar(255), `cod_amount` numeric not null default '0', `delivery_fee` numeric not null default '0', `note` text, `recipient_name` varchar(255), `recipient_phone` varchar(255), `recipient_address` text, `booked_at` timestamp, `tracking_source` varchar(255) not null default 'api', `last_synced_at` timestamp, foreign key(`order_id`) references `orders`(`id`) on delete cascade);


DROP TABLE IF EXISTS `cash_register_sessions`;
CREATE TABLE `cash_register_sessions` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `location_id` bigint unsigned not null, `terminal_name` varchar(255) not null, `opened_by` bigint unsigned not null, `opening_balance` numeric not null, `closing_balance_expected` numeric not null default '0', `closing_balance_counted` numeric, `status` varchar(255) not null default 'open', `opened_at` timestamp not null default CURRENT_TIMESTAMP, `closed_at` timestamp, `created_at` timestamp, `updated_at` timestamp, foreign key(`location_id`) references `locations`(`id`) on delete restrict, foreign key(`opened_by`) references `users`(`id`) on delete restrict);


DROP TABLE IF EXISTS `expense_categories`;
CREATE TABLE `expense_categories` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `name` varchar(255) not null, `created_at` timestamp, `updated_at` timestamp);


DROP TABLE IF EXISTS `expenses`;
CREATE TABLE `expenses` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `expense_category_id` bigint unsigned not null, `location_id` bigint unsigned, `amount` numeric not null, `date` date not null, `notes` text, `receipt_path` varchar(255), `recorded_by` bigint unsigned not null, `created_at` timestamp, `updated_at` timestamp, foreign key(`expense_category_id`) references `expense_categories`(`id`) on delete restrict, foreign key(`location_id`) references `locations`(`id`) on delete restrict, foreign key(`recorded_by`) references `users`(`id`) on delete restrict);


DROP TABLE IF EXISTS `supplier_payments`;
CREATE TABLE `supplier_payments` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `supplier_id` bigint unsigned not null, `material_purchase_order_id` bigint unsigned, `amount` numeric not null, `method` varchar(255) not null, `paid_at` date not null, `recorded_by` bigint unsigned not null, `created_at` timestamp, `updated_at` timestamp, foreign key(`supplier_id`) references `suppliers`(`id`) on delete restrict, foreign key(`material_purchase_order_id`) references `material_purchase_orders`(`id`) on delete set null, foreign key(`recorded_by`) references `users`(`id`) on delete restrict);


DROP TABLE IF EXISTS `activity_log`;
CREATE TABLE `activity_log` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `log_name` varchar(255), `description` text not null, `subject_type` varchar(255), `subject_id` bigint unsigned, `causer_type` varchar(255), `causer_id` bigint unsigned, `properties` text, `batch_uuid` varchar(255), `event` varchar(255), `created_at` timestamp, `updated_at` timestamp);

INSERT INTO `activity_log` VALUES (1, 'default', 'User created', 'App\\Models\\User', 1, NULL, NULL, '{"attributes":{"name":"Super Admin","email":"admin@yourdomain.com","status":"active","phone":null}}', NULL, 'created', '2026-09-07 16:48:39', '2026-09-07 16:48:39');
INSERT INTO `activity_log` VALUES (2, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 1, '[]', NULL, NULL, '2026-09-07 17:15:37', '2026-09-07 17:15:37');
INSERT INTO `activity_log` VALUES (3, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 1, '[]', NULL, NULL, '2026-09-07 17:17:56', '2026-09-07 17:17:56');
INSERT INTO `activity_log` VALUES (4, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 2, '[]', NULL, NULL, '2026-09-18 23:29:07', '2026-09-18 23:29:07');
INSERT INTO `activity_log` VALUES (5, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 2, '[]', NULL, NULL, '2026-09-18 23:51:27', '2026-09-18 23:51:27');

DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `customer_id` bigint unsigned not null, `order_id` bigint unsigned, `rating` integer not null, `comment` text, `status` varchar(255) not null default 'pending', `created_at` timestamp, `updated_at` timestamp, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`customer_id`) references `customers`(`id`) on delete cascade, foreign key(`order_id`) references `orders`(`id`) on delete set null);


DROP TABLE IF EXISTS `wishlists`;
CREATE TABLE `wishlists` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `customer_id` bigint unsigned not null, `product_variant_id` bigint unsigned not null, `created_at` timestamp, `updated_at` timestamp, foreign key(`customer_id`) references `customers`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade);


DROP TABLE IF EXISTS `work_order_items`;
CREATE TABLE `work_order_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `work_order_id` bigint unsigned not null, `product_id` bigint unsigned, `description` varchar(255) not null, `quantity_planned` numeric not null, `quantity_completed` numeric not null default ('0'), `product_variant_id` bigint unsigned, foreign key(`work_order_id`) references work_orders(`id`) on delete cascade on update no action, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete set null);


DROP TABLE IF EXISTS `low_stock_alerts`;
CREATE TABLE `low_stock_alerts` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `stockable_type` varchar(255) not null, `stockable_id` bigint unsigned not null, `location_id` bigint unsigned, `triggered_at` timestamp not null, `resolved_at` timestamp, `created_at` timestamp, `updated_at` timestamp);


DROP TABLE IF EXISTS `order_returns`;
CREATE TABLE `order_returns` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `customer_id` bigint unsigned, `status` varchar(255) not null default 'requested', `reason` text, `requested_at` timestamp not null default CURRENT_TIMESTAMP, `approved_by` bigint unsigned, `received_by` bigint unsigned, `refund_amount` numeric not null default '0', `refund_method` varchar(255) not null default 'cash', `created_at` timestamp, `updated_at` timestamp, foreign key(`order_id`) references `orders`(`id`) on delete cascade, foreign key(`customer_id`) references `customers`(`id`) on delete set null, foreign key(`approved_by`) references `users`(`id`) on delete set null, foreign key(`received_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `order_return_items`;
CREATE TABLE `order_return_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `return_id` bigint unsigned not null, `order_item_id` bigint unsigned not null, `quantity` integer not null default '1', `condition` varchar(255) not null default 'sellable', `restock_location_id` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, foreign key(`return_id`) references `order_returns`(`id`) on delete cascade, foreign key(`order_item_id`) references `order_items`(`id`) on delete cascade, foreign key(`restock_location_id`) references `locations`(`id`) on delete set null);


DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `code` varchar(255) not null, `name` varchar(255) not null, `type` varchar(255) not null, `parent_id` bigint unsigned, `is_active` tinyint(1) not null default '1', `created_at` timestamp, `updated_at` timestamp, foreign key(`parent_id`) references `accounts`(`id`) on delete set null);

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
CREATE TABLE `journal_entries` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `entry_number` varchar(255) not null, `entry_date` date not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `notes` text, `created_by` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, foreign key(`created_by`) references `users`(`id`) on delete set null);


DROP TABLE IF EXISTS `journal_entry_lines`;
CREATE TABLE `journal_entry_lines` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `journal_entry_id` bigint unsigned not null, `account_id` bigint unsigned not null, `debit` numeric not null default '0', `credit` numeric not null default '0', `memo` varchar(255), `created_at` timestamp, `updated_at` timestamp, foreign key(`journal_entry_id`) references `journal_entries`(`id`) on delete cascade, foreign key(`account_id`) references `accounts`(`id`) on delete restrict);


DROP TABLE IF EXISTS `failed_bookings`;
CREATE TABLE `failed_bookings` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `order_id` bigint unsigned not null, `courier` varchar(255) not null default 'steadfast', `error_message` text not null, `attempted_at` timestamp not null default CURRENT_TIMESTAMP, `resolved_at` timestamp, `created_at` timestamp, `updated_at` timestamp, foreign key(`order_id`) references `orders`(`id`) on delete cascade);


DROP TABLE IF EXISTS `courier_remittances`;
CREATE TABLE `courier_remittances` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `courier` varchar(255) not null default 'steadfast', `remittance_id` varchar(255), `reference` varchar(255), `amount` numeric not null default '0', `remittance_date` timestamp, `status` varchar(255) not null default 'completed', `raw_data` text, `journal_entry_id` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, foreign key(`journal_entry_id`) references `journal_entries`(`id`) on delete set null);


DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `sku_prefix` varchar(255), `name` varchar(255) not null, `slug` varchar(255) not null, `category_id` bigint unsigned, `brand` varchar(255), `description` text, `cost_price` numeric, `base_price` numeric not null default ('0'), `tax_class` varchar(255), `status` varchar(255) not null default 'active', `is_pos_active` tinyint(1) not null default '1', `is_ecom_active` tinyint(1) not null default '1', `meta_title` varchar(255), `meta_description` text, `size_guide` text, `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, `discount_price` numeric, `product_type` varchar(255) not null default ('variant'), `is_featured` tinyint(1) not null default '0', foreign key(`category_id`) references product_categories(`id`) on delete set null on update no action);


DROP TABLE IF EXISTS `product_boms`;
CREATE TABLE `product_boms` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `product_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `material_id` bigint unsigned not null, `quantity_per_unit` numeric not null, `created_at` timestamp, `updated_at` timestamp, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade, foreign key(`material_id`) references `materials`(`id`) on delete cascade);


DROP TABLE IF EXISTS `worker_product_rates`;
CREATE TABLE `worker_product_rates` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `product_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `rate_per_unit` numeric not null, `effective_from` date not null default '2026-09-07 16:48:36', `created_at` timestamp, `updated_at` timestamp, foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade);


DROP TABLE IF EXISTS `production_contracts`;
CREATE TABLE `production_contracts` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `product_id` bigint unsigned not null, `product_variant_id` bigint unsigned, `target_quantity` integer not null, `total_contract_price` numeric not null, `units_completed` integer not null default '0', `status` varchar(255) not null default 'active', `start_date` date, `end_date` date, `created_at` timestamp, `updated_at` timestamp, foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`product_id`) references `products`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade);


DROP TABLE IF EXISTS `daily_production_entries`;
CREATE TABLE `daily_production_entries` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `entry_date` date not null, `worker_id` bigint unsigned not null, `product_id` bigint unsigned not null, `cash_advance_paid` numeric not null default '0', `total_bill` numeric not null default '0', `notes` text, `created_by` varchar(255), `created_at` timestamp, `updated_at` timestamp, foreign key(`worker_id`) references `workers`(`id`) on delete cascade, foreign key(`product_id`) references `products`(`id`) on delete cascade);


DROP TABLE IF EXISTS `daily_production_entry_items`;
CREATE TABLE `daily_production_entry_items` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `entry_id` bigint unsigned not null, `product_variant_id` bigint unsigned not null, `quantity` integer not null, `unit_rate_used` numeric not null default '0', `line_amount` numeric not null default '0', `created_at` timestamp, `updated_at` timestamp, foreign key(`entry_id`) references `daily_production_entries`(`id`) on delete cascade, foreign key(`product_variant_id`) references `product_variants`(`id`) on delete cascade);


DROP TABLE IF EXISTS `worker_ledger_entries`;
CREATE TABLE `worker_ledger_entries` (`id` bigint unsigned primary key AUTO_INCREMENT not null, `worker_id` bigint unsigned not null, `date` date not null, `type` varchar(255) not null, `amount` numeric not null, `running_balance` numeric not null, `reference_type` varchar(255), `reference_id` bigint unsigned, `created_at` timestamp, `updated_at` timestamp, foreign key(`worker_id`) references `workers`(`id`) on delete cascade);


DROP TABLE IF EXISTS `cache`;
CREATE TABLE `cache` (`key` varchar(255) not null, `value` text not null, `expiration` integer not null, primary key (`key`));


DROP TABLE IF EXISTS `cache_locks`;
CREATE TABLE `cache_locks` (`key` varchar(255) not null, `owner` varchar(255) not null, `expiration` integer not null, primary key (`key`));


-- ==========================================
-- PATCH: Soft Delete columns
-- ==========================================
ALTER TABLE `product_categories` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `materials` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `material_categories` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `work_orders` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `workers` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `expenses` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `suppliers` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;
ALTER TABLE `material_purchase_orders` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;

-- PATCH: is_pos_active / is_ecom_active on products (in case CREATE TABLE was not replaced)
ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `is_pos_active` tinyint(1) NOT NULL DEFAULT '1';
ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `is_ecom_active` tinyint(1) NOT NULL DEFAULT '1';
ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `size_guide` text NULL;
ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;

-- PATCH: sync is_pos_active / is_ecom_active from old status field
UPDATE `products` SET `is_pos_active` = CASE WHEN `status` = 'active' THEN 1 ELSE 0 END, `is_ecom_active` = CASE WHEN `status` = 'active' THEN 1 ELSE 0 END;

-- ==========================================
-- NEW TABLE: worker_daily_logs
-- ==========================================
DROP TABLE IF EXISTS `worker_daily_logs`;
CREATE TABLE `worker_daily_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `worker_id` bigint unsigned NOT NULL,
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
  CONSTRAINT `worker_daily_logs_worker_id_foreign` FOREIGN KEY (`worker_id`) REFERENCES `workers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- PATCH: Database UTF-8 Charset & Collation Conversion for Bangla Support
-- ==========================================
ALTER TABLE `products` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `product_categories` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `product_variants` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `product_images` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `reviews` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `orders` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `order_items` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `customers` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `settings` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `workers` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `worker_categories` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `worker_daily_logs` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `materials` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `material_categories` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `suppliers` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `work_orders` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `production_contracts` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `daily_production_entries` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `coupons` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES ('2026_09_30_000001_create_worker_daily_logs_table', 2);
INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES ('2026_09_30_150000_add_deleted_at_to_orders_table', 2);
INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES ('2026_10_01_000000_add_deleted_at_to_multiple_tables', 2);
INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES ('2026_10_01_000001_add_pos_ecom_activation_to_products_table', 2);
INSERT IGNORE INTO `migrations` (`migration`, `batch`) VALUES ('2026_10_01_000002_convert_database_charset_to_utf8mb4', 2);


SET FOREIGN_KEY_CHECKS=1;
