import subprocess

# Read the existing SQL
with open('mirfashion_mysql.sql', 'r') as f:
    sql = f.read()

# ---- 1. FIX products table — add is_pos_active, is_ecom_active, size_guide ----
old_products = (
    "CREATE TABLE `products` (`id` bigint unsigned primary key AUTO_INCREMENT not null, "
    "`sku_prefix` varchar(255), `name` varchar(255) not null, `slug` varchar(255) not null, "
    "`category_id` bigint unsigned, `brand` varchar(255), `description` text, "
    "`cost_price` numeric, `base_price` numeric not null default ('0'), `tax_class` varchar(255), "
    "`status` varchar(255) not null default 'inactive', `meta_title` varchar(255), "
    "`meta_description` text, `created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, "
    "`discount_price` numeric, `product_type` varchar(255) not null default ('variant'), "
    "`is_featured` tinyint(1) not null default '0', "
    "foreign key(`category_id`) references product_categories(`id`) on delete set null on update no action);"
)

new_products = (
    "CREATE TABLE `products` (`id` bigint unsigned primary key AUTO_INCREMENT not null, "
    "`sku_prefix` varchar(255), `name` varchar(255) not null, `slug` varchar(255) not null, "
    "`category_id` bigint unsigned, `brand` varchar(255), `description` text, "
    "`cost_price` numeric, `base_price` numeric not null default ('0'), `tax_class` varchar(255), "
    "`status` varchar(255) not null default 'active', `is_pos_active` tinyint(1) not null default '1', "
    "`is_ecom_active` tinyint(1) not null default '1', "
    "`meta_title` varchar(255), `meta_description` text, `size_guide` text, "
    "`created_at` timestamp, `updated_at` timestamp, `deleted_at` timestamp, "
    "`discount_price` numeric, `product_type` varchar(255) not null default ('variant'), "
    "`is_featured` tinyint(1) not null default '0', "
    "foreign key(`category_id`) references product_categories(`id`) on delete set null on update no action);"
)

if old_products in sql:
    sql = sql.replace(old_products, new_products)
    print("OK: products table updated with is_pos_active, is_ecom_active, size_guide")
else:
    print("WARN: products table pattern not found — appending ALTER TABLE instead")

# ---- 2. ADD deleted_at to tables that don't have it ----
tables_needing_deleted_at = [
    'product_categories',
    'materials',
    'material_categories',
    'work_orders',
    'workers',
    'expenses',
    'suppliers',
    'material_purchase_orders',
]

patch_alters = "\n-- ==========================================\n-- PATCH: Soft Delete columns\n-- ==========================================\n"
for t in tables_needing_deleted_at:
    patch_alters += f"ALTER TABLE `{t}` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;\n"

patch_alters += "\n-- PATCH: is_pos_active / is_ecom_active on products (in case CREATE TABLE was not replaced)\n"
patch_alters += "ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `is_pos_active` tinyint(1) NOT NULL DEFAULT '1';\n"
patch_alters += "ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `is_ecom_active` tinyint(1) NOT NULL DEFAULT '1';\n"
patch_alters += "ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `size_guide` text NULL;\n"
patch_alters += "ALTER TABLE `orders` ADD COLUMN IF NOT EXISTS `deleted_at` timestamp NULL DEFAULT NULL;\n"

# Update product statuses to default active (migrate old inactive -> default all active for fresh install)
patch_alters += "\n-- PATCH: sync is_pos_active / is_ecom_active from old status field\n"
patch_alters += "UPDATE `products` SET `is_pos_active` = CASE WHEN `status` = 'active' THEN 1 ELSE 0 END, `is_ecom_active` = CASE WHEN `status` = 'active' THEN 1 ELSE 0 END;\n"

# ---- 3. ADD worker_daily_logs table ----
patch_worker_logs = """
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
"""

# ---- 4. ADD new migration records and utf8mb4 conversion ----
patch_migrations = """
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
"""

# ---- Assemble final SQL ----
# Remove the trailing SET FOREIGN_KEY_CHECKS=1; and re-add at end
sql = sql.rstrip()
if sql.endswith('SET FOREIGN_KEY_CHECKS=1;'):
    sql = sql[:-len('SET FOREIGN_KEY_CHECKS=1;')].rstrip()

final_sql = sql + "\n\n" + patch_alters + patch_worker_logs + patch_migrations + "\n\nSET FOREIGN_KEY_CHECKS=1;\n"

with open('mirfashion_updated.sql', 'w') as f:
    f.write(final_sql)

print("SUCCESS: mirfashion_updated.sql written")
