-- Mirfashion Universal Commerce Database Export for MySQL / phpMyAdmin
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';
SET time_zone = '+00:00';

-- --------------------------------------------------------
-- Table structure for `accounts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `code` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `parent_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `accounts`
INSERT INTO `accounts` (`id`, `code`, `name`, `type`, `parent_id`, `is_active`, `created_at`, `updated_at`) VALUES
(1, '1070', 'Courier Receivable (Steadfast)', 'asset', NULL, 1, '2026-09-07 16:48:36', '2026-09-07 16:48:36'),
(2, '1010', 'Cash on Hand', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(3, '1020', 'Bank Account', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(4, '1030', 'Mobile Money (bKash/Nagad)', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(5, '1040', 'Accounts Receivable', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(6, '1050', 'Raw Material Inventory', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(7, '1060', 'Finished Goods Inventory', 'asset', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(8, '2010', 'Accounts Payable (Suppliers)', 'liability', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(9, '2020', 'Accrued Payroll', 'liability', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(10, '3010', 'Owner''s Capital', 'equity', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(11, '3020', 'Retained Earnings', 'equity', NULL, 1, '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(12, '4010', 'E-commerce Sales Revenue', 'revenue', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40'),
(13, '4020', 'POS Sales Revenue', 'revenue', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40'),
(14, '5010', 'Cost of Goods Sold (COGS)', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40'),
(15, '5020', 'Raw Material Consumption Expense', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40'),
(16, '5030', 'Factory Labor / Payroll Expense', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40'),
(17, '5040', 'Operating & Administrative Expense', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40'),
(18, '5050', 'Customer Returns & Refunds', 'expense', NULL, 1, '2026-09-07 16:48:40', '2026-09-07 16:48:40');

-- --------------------------------------------------------
-- Table structure for `activity_log`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `activity_log`;
CREATE TABLE `activity_log` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `log_name` VARCHAR(255) DEFAULT NULL,
  `description` TEXT NOT NULL,
  `subject_type` VARCHAR(255) DEFAULT NULL,
  `subject_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `causer_type` VARCHAR(255) DEFAULT NULL,
  `causer_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `properties` TEXT DEFAULT NULL,
  `batch_uuid` VARCHAR(255) DEFAULT NULL,
  `event` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `activity_log`
INSERT INTO `activity_log` (`id`, `log_name`, `description`, `subject_type`, `subject_id`, `causer_type`, `causer_id`, `properties`, `batch_uuid`, `event`, `created_at`, `updated_at`) VALUES
(1, 'default', 'User created', 'App\\Models\\User', 1, NULL, NULL, '{"attributes":{"name":"Super Admin","email":"admin@yourdomain.com","status":"active","phone":null}}', NULL, 'created', '2026-09-07 16:48:39', '2026-09-07 16:48:39'),
(2, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 1, '[]', NULL, NULL, '2026-09-07 17:15:37', '2026-09-07 17:15:37'),
(3, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 1, '[]', NULL, NULL, '2026-09-07 17:17:56', '2026-09-07 17:17:56'),
(4, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 2, '[]', NULL, NULL, '2026-09-18 23:29:07', '2026-09-18 23:29:07'),
(5, 'auth', 'Admin login', NULL, NULL, 'App\\Models\\User', 2, '[]', NULL, NULL, '2026-09-18 23:51:27', '2026-09-18 23:51:27');

-- --------------------------------------------------------
-- Table structure for `cache`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `cache`;
CREATE TABLE `cache` (
  `key` VARCHAR(255) NOT NULL,
  `value` TEXT NOT NULL,
  `expiration` INT(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `cache_locks`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `cache_locks`;
CREATE TABLE `cache_locks` (
  `key` VARCHAR(255) NOT NULL,
  `owner` VARCHAR(255) NOT NULL,
  `expiration` INT(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `cash_register_sessions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `cash_register_sessions`;
CREATE TABLE `cash_register_sessions` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `terminal_name` VARCHAR(255) NOT NULL,
  `opened_by` BIGINT(20) UNSIGNED NOT NULL,
  `opening_balance` DECIMAL(12,2) NOT NULL,
  `closing_balance_expected` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `closing_balance_counted` DECIMAL(12,2) DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'open',
  `opened_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closed_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `coupons`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `code` VARCHAR(255) NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `value` DECIMAL(12,2) NOT NULL,
  `min_order_amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `usage_limit` INT(11) DEFAULT NULL,
  `usage_count` INT(11) NOT NULL DEFAULT 0,
  `starts_at` TIMESTAMP NULL DEFAULT NULL,
  `expires_at` TIMESTAMP NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `courier_remittances`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `courier_remittances`;
CREATE TABLE `courier_remittances` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `courier` VARCHAR(255) NOT NULL DEFAULT 'steadfast',
  `remittance_id` VARCHAR(255) DEFAULT NULL,
  `reference` VARCHAR(255) DEFAULT NULL,
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `remittance_date` TIMESTAMP NULL DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'completed',
  `raw_data` TEXT DEFAULT NULL,
  `journal_entry_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `customer_addresses`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `customer_addresses`;
CREATE TABLE `customer_addresses` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `customer_id` BIGINT(20) UNSIGNED NOT NULL,
  `label` VARCHAR(255) DEFAULT NULL,
  `recipient_name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) NOT NULL,
  `address_line` TEXT NOT NULL,
  `city` VARCHAR(255) NOT NULL,
  `area` VARCHAR(255) DEFAULT NULL,
  `postcode` VARCHAR(255) DEFAULT NULL,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `customers`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `customers`;
CREATE TABLE `customers` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `user_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  `is_blocked` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `daily_production_entries`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `daily_production_entries`;
CREATE TABLE `daily_production_entries` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `entry_date` DATE NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `cash_advance_paid` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `total_bill` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `notes` TEXT DEFAULT NULL,
  `created_by` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `daily_production_entry_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `daily_production_entry_items`;
CREATE TABLE `daily_production_entry_items` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `entry_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity` INT(11) NOT NULL,
  `unit_rate_used` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `line_amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `expense_categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `expense_categories`;
CREATE TABLE `expense_categories` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `expenses`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `expenses`;
CREATE TABLE `expenses` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `expense_category_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `date` DATE NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `receipt_path` VARCHAR(255) DEFAULT NULL,
  `recorded_by` BIGINT(20) UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `failed_bookings`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `failed_bookings`;
CREATE TABLE `failed_bookings` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_id` BIGINT(20) UNSIGNED NOT NULL,
  `courier` VARCHAR(255) NOT NULL DEFAULT 'steadfast',
  `error_message` TEXT NOT NULL,
  `attempted_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `resolved_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `failed_jobs`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `failed_jobs`;
CREATE TABLE `failed_jobs` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `uuid` VARCHAR(255) NOT NULL,
  `connection` TEXT NOT NULL,
  `queue` TEXT NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `exception` LONGTEXT NOT NULL,
  `failed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `job_batches`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `job_batches`;
CREATE TABLE `job_batches` (
  `id` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `total_jobs` INT(11) NOT NULL,
  `pending_jobs` INT(11) NOT NULL,
  `failed_jobs` INT(11) NOT NULL,
  `failed_job_ids` LONGTEXT NOT NULL,
  `options` MEDIUMTEXT DEFAULT NULL,
  `cancelled_at` INT(11) DEFAULT NULL,
  `created_at` INT(11) NOT NULL,
  `finished_at` INT(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `jobs`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `jobs`;
CREATE TABLE `jobs` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `queue` VARCHAR(255) NOT NULL,
  `payload` TEXT NOT NULL,
  `attempts` INT(11) NOT NULL,
  `reserved_at` INT(11) DEFAULT NULL,
  `available_at` INT(11) NOT NULL,
  `created_at` TIMESTAMP NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `journal_entries`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `journal_entries`;
CREATE TABLE `journal_entries` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `entry_number` VARCHAR(255) NOT NULL,
  `entry_date` DATE NOT NULL,
  `reference_type` VARCHAR(255) DEFAULT NULL,
  `reference_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `journal_entry_lines`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `journal_entry_lines`;
CREATE TABLE `journal_entry_lines` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `journal_entry_id` BIGINT(20) UNSIGNED NOT NULL,
  `account_id` BIGINT(20) UNSIGNED NOT NULL,
  `debit` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `credit` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `memo` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `locations`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `locations`;
CREATE TABLE `locations` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(255) NOT NULL DEFAULT 'both',
  `address` TEXT DEFAULT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `locations`
INSERT INTO `locations` (`id`, `name`, `type`, `address`, `phone`, `is_active`, `is_default`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Main Store', 'both', 'Dhaka, Bangladesh', NULL, 1, 1, '2026-09-07 16:48:38', '2026-09-07 16:48:38', NULL);

-- --------------------------------------------------------
-- Table structure for `low_stock_alerts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `low_stock_alerts`;
CREATE TABLE `low_stock_alerts` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `stockable_type` VARCHAR(255) NOT NULL,
  `stockable_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `triggered_at` TIMESTAMP NOT NULL,
  `resolved_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `material_categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `material_categories`;
CREATE TABLE `material_categories` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `parent_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `material_purchase_order_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `material_purchase_order_items`;
CREATE TABLE `material_purchase_order_items` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `material_purchase_order_id` BIGINT(20) UNSIGNED NOT NULL,
  `material_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity_ordered` DECIMAL(12,2) NOT NULL,
  `quantity_received` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `unit_cost` DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `material_purchase_orders`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `material_purchase_orders`;
CREATE TABLE `material_purchase_orders` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `po_number` VARCHAR(255) NOT NULL,
  `supplier_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'draft',
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `total` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `notes` TEXT DEFAULT NULL,
  `created_by` BIGINT(20) UNSIGNED NOT NULL,
  `approved_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `ordered_at` TIMESTAMP NULL DEFAULT NULL,
  `expected_at` DATE DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `material_stock`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `material_stock`;
CREATE TABLE `material_stock` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `material_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity` DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `material_stock_movements`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `material_stock_movements`;
CREATE TABLE `material_stock_movements` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `material_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `quantity` DECIMAL(12,2) NOT NULL,
  `reference_type` VARCHAR(255) DEFAULT NULL,
  `reference_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `material_wastage`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `material_wastage`;
CREATE TABLE `material_wastage` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `material_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity` DECIMAL(12,2) NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `recorded_by` BIGINT(20) UNSIGNED NOT NULL,
  `occurred_at` TIMESTAMP NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `materials`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `materials`;
CREATE TABLE `materials` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `sku` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `category_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `unit_of_measure` VARCHAR(255) NOT NULL DEFAULT 'pcs',
  `reorder_level` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `standard_cost` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `image_path` VARCHAR(255) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `model_has_permissions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `model_has_permissions`;
CREATE TABLE `model_has_permissions` (
  `permission_id` BIGINT(20) UNSIGNED NOT NULL,
  `model_type` VARCHAR(255) NOT NULL,
  `model_id` BIGINT(20) UNSIGNED NOT NULL,
  PRIMARY KEY (`permission_id`, `model_id`, `model_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `model_has_roles`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `model_has_roles`;
CREATE TABLE `model_has_roles` (
  `role_id` BIGINT(20) UNSIGNED NOT NULL,
  `model_type` VARCHAR(255) NOT NULL,
  `model_id` BIGINT(20) UNSIGNED NOT NULL,
  PRIMARY KEY (`role_id`, `model_id`, `model_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `model_has_roles`
INSERT INTO `model_has_roles` (`role_id`, `model_type`, `model_id`) VALUES
(1, 'App\\Models\\User', 1);

-- --------------------------------------------------------
-- Table structure for `order_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `sku_snapshot` VARCHAR(255) NOT NULL,
  `name_snapshot` VARCHAR(255) NOT NULL,
  `quantity` INT(11) NOT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `discount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `line_total` DECIMAL(12,2) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `cost_at_sale` DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `order_return_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_return_items`;
CREATE TABLE `order_return_items` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `return_id` BIGINT(20) UNSIGNED NOT NULL,
  `order_item_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity` INT(11) NOT NULL DEFAULT 1,
  `condition` VARCHAR(255) NOT NULL DEFAULT 'sellable',
  `restock_location_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `order_returns`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_returns`;
CREATE TABLE `order_returns` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_id` BIGINT(20) UNSIGNED NOT NULL,
  `customer_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'requested',
  `reason` TEXT DEFAULT NULL,
  `requested_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `approved_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `received_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `refund_amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `refund_method` VARCHAR(255) NOT NULL DEFAULT 'cash',
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `order_status_history`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_status_history`;
CREATE TABLE `order_status_history` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_id` BIGINT(20) UNSIGNED NOT NULL,
  `from_status` VARCHAR(255) DEFAULT NULL,
  `to_status` VARCHAR(255) NOT NULL,
  `changed_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `note` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `orders`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_number` VARCHAR(255) NOT NULL,
  `channel` VARCHAR(255) NOT NULL DEFAULT 'online',
  `customer_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `location_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
  `payment_status` VARCHAR(255) NOT NULL DEFAULT 'unpaid',
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `discount_total` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `tax_total` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `shipping_fee` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `grand_total` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `currency` VARCHAR(255) NOT NULL DEFAULT 'BDT',
  `guest_name` VARCHAR(255) DEFAULT NULL,
  `guest_phone` VARCHAR(255) DEFAULT NULL,
  `guest_email` VARCHAR(255) DEFAULT NULL,
  `shipping_address` TEXT DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `placed_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `admin_notes` TEXT DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `password_reset_tokens`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens` (
  `email` VARCHAR(255) NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `payments`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_id` BIGINT(20) UNSIGNED NOT NULL,
  `method` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
  `transaction_id` VARCHAR(255) DEFAULT NULL,
  `gateway_response` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `permissions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `guard_name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `permissions`
INSERT INTO `permissions` (`id`, `name`, `guard_name`, `created_at`, `updated_at`) VALUES
(1, 'dashboard.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(2, 'materials.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(3, 'materials.create', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(4, 'materials.edit', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(5, 'materials.delete', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(6, 'materials.adjust_stock', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(7, 'materials.purchase_orders.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(8, 'workers.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(9, 'workers.create', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(10, 'workers.edit', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(11, 'workers.delete', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(12, 'workers.attendance.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(13, 'workers.payroll.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(14, 'production.work_orders.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(15, 'production.daily_entry.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(16, 'products.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(17, 'products.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(18, 'products.stock.adjust', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(19, 'products.stock.transfer', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(20, 'ecommerce.catalog.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(21, 'ecommerce.coupons.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(22, 'ecommerce.reviews.moderate', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(23, 'ecommerce.settings.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(24, 'pos.sell', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(25, 'pos.register.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(26, 'pos.returns.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(27, 'orders.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(28, 'orders.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(29, 'orders.refund', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(30, 'shipments.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(31, 'shipments.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(32, 'shipments.book', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(33, 'shipments.finance', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(34, 'customers.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(35, 'customers.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(36, 'finance.expenses.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(37, 'finance.supplier_payments.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(38, 'finance.payroll_payments.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(39, 'finance.reports.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(40, 'reports.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(41, 'locations.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(42, 'users.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(43, 'roles.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(44, 'settings.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(45, 'settings.integrations.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(46, 'settings.general.manage', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(47, 'returns.approve', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(48, 'returns.refund', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37'),
(49, 'activity_log.view', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');

-- --------------------------------------------------------
-- Table structure for `personal_access_tokens`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `personal_access_tokens`;
CREATE TABLE `personal_access_tokens` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `tokenable_type` VARCHAR(255) NOT NULL,
  `tokenable_id` BIGINT(20) UNSIGNED NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `abilities` TEXT DEFAULT NULL,
  `last_used_at` TIMESTAMP NULL DEFAULT NULL,
  `expires_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `personal_access_tokens`
INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\User', 1, 'admin-panel', '4944502b77c6e2be9ffe74505467020b3028dceeec12c97c266dfc02066d0db5', '["*"]', '2026-09-07 17:16:58', NULL, '2026-09-07 17:15:37', '2026-09-07 17:16:58'),
(2, 'App\\Models\\User', 1, 'admin-panel', '89b7339e0b87e5870f3f84d768c34641c243d22b6170bae1a060897c3c412af3', '["*"]', '2026-09-07 18:21:26', NULL, '2026-09-07 17:17:56', '2026-09-07 18:21:26'),
(3, 'App\\Models\\User', 2, 'admin-panel', '1eef30943c1cd370403ca0b412c4cb368c14569d7c089c6d31b40263d3f650d5', '["*"]', NULL, NULL, '2026-09-18 23:29:07', '2026-09-18 23:29:07'),
(4, 'App\\Models\\User', 2, 'admin-panel', 'c72a90eccf50299fd771c40a9d07d3e652602eb886905bfef2f4d8b97757ebea', '["*"]', NULL, NULL, '2026-09-18 23:51:27', '2026-09-18 23:51:27');

-- --------------------------------------------------------
-- Table structure for `product_boms`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_boms`;
CREATE TABLE `product_boms` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `material_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity_per_unit` DECIMAL(12,2) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `product_categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_categories`;
CREATE TABLE `product_categories` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `parent_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `product_categories`
INSERT INTO `product_categories` (`id`, `name`, `parent_id`, `created_at`, `updated_at`) VALUES
(1, 'Panjabi', NULL, '2026-09-20 06:46:51', '2026-09-20 06:46:51'),
(2, 'Wallet', NULL, '2026-09-20 06:46:51', '2026-09-20 06:46:51'),
(3, 'Embroidered Panjabi', 1, '2026-09-20 06:46:51', '2026-09-20 06:46:51'),
(4, 'Cotton Panjabi', 1, '2026-09-20 06:46:51', '2026-09-20 06:46:51'),
(5, 'Silk Panjabi', 1, '2026-09-20 06:46:51', '2026-09-20 06:46:51'),
(6, 'Leather Wallet', 2, '2026-09-20 06:46:51', '2026-09-20 06:46:51'),
(7, 'Card Holder', 2, '2026-09-20 06:46:51', '2026-09-20 06:46:51');

-- --------------------------------------------------------
-- Table structure for `product_images`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `url` VARCHAR(255) NOT NULL,
  `sort_order` INT(11) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `product_stock`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_stock`;
CREATE TABLE `product_stock` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `average_cost` DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `product_stock_movements`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_stock_movements`;
CREATE TABLE `product_stock_movements` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `quantity` DECIMAL(12,2) NOT NULL,
  `reference_type` VARCHAR(255) DEFAULT NULL,
  `reference_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `product_variants`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `sku` VARCHAR(255) NOT NULL,
  `barcode` VARCHAR(255) DEFAULT NULL,
  `size` VARCHAR(255) DEFAULT NULL,
  `color` VARCHAR(255) DEFAULT NULL,
  `price` DECIMAL(12,2) DEFAULT NULL,
  `cost_price` DECIMAL(12,2) DEFAULT NULL,
  `weight_grams` DECIMAL(12,2) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  `discount_price` DECIMAL(12,2) DEFAULT NULL,
  `reorder_level` DECIMAL(12,2) NOT NULL DEFAULT 5,
  `image_url` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `production_contracts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `production_contracts`;
CREATE TABLE `production_contracts` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `target_quantity` INT(11) NOT NULL,
  `total_contract_price` DECIMAL(12,2) NOT NULL,
  `units_completed` INT(11) NOT NULL DEFAULT 0,
  `status` VARCHAR(255) NOT NULL DEFAULT 'active',
  `start_date` DATE DEFAULT NULL,
  `end_date` DATE DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `products`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `sku_prefix` VARCHAR(255) DEFAULT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL,
  `category_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `brand` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `cost_price` DECIMAL(12,2) DEFAULT NULL,
  `base_price` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `tax_class` VARCHAR(255) DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'inactive',
  `meta_title` VARCHAR(255) DEFAULT NULL,
  `meta_description` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  `discount_price` DECIMAL(12,2) DEFAULT NULL,
  `product_type` VARCHAR(255) NOT NULL DEFAULT 'variant',
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `reviews`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `customer_id` BIGINT(20) UNSIGNED NOT NULL,
  `order_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `rating` INT(11) NOT NULL,
  `comment` TEXT DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `role_has_permissions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `role_has_permissions`;
CREATE TABLE `role_has_permissions` (
  `permission_id` BIGINT(20) UNSIGNED NOT NULL,
  `role_id` BIGINT(20) UNSIGNED NOT NULL,
  PRIMARY KEY (`permission_id`, `role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `role_has_permissions`
INSERT INTO `role_has_permissions` (`permission_id`, `role_id`) VALUES
(1, 1),
(2, 1),
(3, 1),
(4, 1),
(5, 1),
(6, 1),
(7, 1),
(8, 1),
(9, 1),
(10, 1),
(11, 1),
(12, 1),
(13, 1),
(14, 1),
(15, 1),
(16, 1),
(17, 1),
(18, 1),
(19, 1),
(20, 1),
(21, 1),
(22, 1),
(23, 1),
(24, 1),
(25, 1),
(26, 1),
(27, 1),
(28, 1),
(29, 1),
(30, 1),
(31, 1),
(32, 1),
(33, 1),
(34, 1),
(35, 1),
(36, 1),
(37, 1),
(38, 1),
(39, 1),
(40, 1),
(41, 1),
(42, 1),
(43, 1),
(44, 1),
(45, 1),
(46, 1),
(47, 1),
(48, 1),
(49, 1);

-- --------------------------------------------------------
-- Table structure for `roles`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `guard_name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `roles`
INSERT INTO `roles` (`id`, `name`, `guard_name`, `created_at`, `updated_at`) VALUES
(1, 'super_admin', 'web', '2026-09-07 16:48:37', '2026-09-07 16:48:37');

-- --------------------------------------------------------
-- Table structure for `sessions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
  `id` VARCHAR(255) NOT NULL,
  `user_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `user_agent` TEXT DEFAULT NULL,
  `payload` LONGTEXT NOT NULL,
  `last_activity` INT(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `settings`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `group` VARCHAR(255) NOT NULL,
  `key` VARCHAR(255) NOT NULL,
  `value` TEXT DEFAULT NULL,
  `is_encrypted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `shipments`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `shipments`;
CREATE TABLE `shipments` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `order_id` BIGINT(20) UNSIGNED NOT NULL,
  `courier` VARCHAR(255) NOT NULL,
  `tracking_number` VARCHAR(255) DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
  `courier_response` TEXT DEFAULT NULL,
  `shipped_at` TIMESTAMP NULL DEFAULT NULL,
  `delivered_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `consignment_id` VARCHAR(255) DEFAULT NULL,
  `tracking_code` VARCHAR(255) DEFAULT NULL,
  `invoice` VARCHAR(255) DEFAULT NULL,
  `cod_amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `delivery_fee` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `note` TEXT DEFAULT NULL,
  `recipient_name` VARCHAR(255) DEFAULT NULL,
  `recipient_phone` VARCHAR(255) DEFAULT NULL,
  `recipient_address` TEXT DEFAULT NULL,
  `booked_at` TIMESTAMP NULL DEFAULT NULL,
  `tracking_source` VARCHAR(255) NOT NULL DEFAULT 'api',
  `last_synced_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `supplier_payments`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `supplier_payments`;
CREATE TABLE `supplier_payments` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `supplier_id` BIGINT(20) UNSIGNED NOT NULL,
  `material_purchase_order_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `method` VARCHAR(255) NOT NULL,
  `paid_at` TIMESTAMP NOT NULL,
  `recorded_by` BIGINT(20) UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `suppliers`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `suppliers`;
CREATE TABLE `suppliers` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `contact_person` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `payment_terms` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `users`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `email_verified_at` TIMESTAMP NULL DEFAULT NULL,
  `password` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `google_id` VARCHAR(255) DEFAULT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'active',
  `last_login_at` TIMESTAMP NULL DEFAULT NULL,
  `remember_token` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  `failed_login_attempts` INT(11) NOT NULL DEFAULT 0,
  `locked_until` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table `users`
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `phone`, `avatar`, `google_id`, `status`, `last_login_at`, `remember_token`, `created_at`, `updated_at`, `deleted_at`, `failed_login_attempts`, `locked_until`) VALUES
(1, 'Super Admin', 'admin@yourdomain.com', '2026-09-07 16:48:39', '$2y$12$GDJVTEk.uRQwnOO6wk606urf4x5SbSOvzjZRS9MSh0EVz5DpSYB5a', NULL, NULL, NULL, 'active', '2026-09-07 17:17:56', NULL, '2026-09-07 16:48:39', '2026-09-07 17:17:56', NULL, 0, NULL),
(2, 'Super Admin', 'admin@mirfashion.com', NULL, '$2y$12$GDJVTEk.uRQwnOO6wk606urf4x5SbSOvzjZRS9MSh0EVz5DpSYB5a', NULL, NULL, NULL, 'active', '2026-09-18 23:51:27', NULL, '2026-09-08 03:43:49', '2026-09-18 23:51:27', NULL, 0, NULL),
(3, 'Super Admin', 'admin@mirhost.xyz', NULL, '$2y$12$GDJVTEk.uRQwnOO6wk606urf4x5SbSOvzjZRS9MSh0EVz5DpSYB5a', NULL, NULL, NULL, 'active', NULL, NULL, '2026-09-08 03:43:50', '2026-09-08 03:43:50', NULL, 0, NULL);

-- --------------------------------------------------------
-- Table structure for `wishlists`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `wishlists`;
CREATE TABLE `wishlists` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `customer_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `work_order_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `work_order_items`;
CREATE TABLE `work_order_items` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `work_order_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `description` VARCHAR(255) NOT NULL,
  `quantity_planned` DECIMAL(12,2) NOT NULL,
  `quantity_completed` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `product_variant_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `work_order_material_consumption`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `work_order_material_consumption`;
CREATE TABLE `work_order_material_consumption` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `work_order_id` BIGINT(20) UNSIGNED NOT NULL,
  `material_id` BIGINT(20) UNSIGNED NOT NULL,
  `quantity_consumed` DECIMAL(12,2) NOT NULL,
  `created_by` BIGINT(20) UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `work_order_worker_assignments`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `work_order_worker_assignments`;
CREATE TABLE `work_order_worker_assignments` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `work_order_id` BIGINT(20) UNSIGNED NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `assigned_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `unassigned_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `work_orders`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `work_orders`;
CREATE TABLE `work_orders` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `wo_number` VARCHAR(255) NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'draft',
  `notes` TEXT DEFAULT NULL,
  `created_by` BIGINT(20) UNSIGNED NOT NULL,
  `started_at` TIMESTAMP NULL DEFAULT NULL,
  `completed_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `worker_attendance`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `worker_attendance`;
CREATE TABLE `worker_attendance` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `status` VARCHAR(255) NOT NULL DEFAULT 'present',
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `item_name` VARCHAR(255) DEFAULT 'Panjabi',
  `piece_count` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `piece_rate` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `total_earned` DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `worker_categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `worker_categories`;
CREATE TABLE `worker_categories` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `worker_ledger_entries`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `worker_ledger_entries`;
CREATE TABLE `worker_ledger_entries` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `running_balance` DECIMAL(12,2) NOT NULL,
  `reference_type` VARCHAR(255) DEFAULT NULL,
  `reference_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `worker_product_rates`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `worker_product_rates`;
CREATE TABLE `worker_product_rates` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_id` BIGINT(20) UNSIGNED NOT NULL,
  `product_variant_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `rate_per_unit` DECIMAL(12,2) NOT NULL,
  `effective_from` TIMESTAMP NOT NULL DEFAULT '2026-09-07 16:48:36',
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `worker_salary_records`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `worker_salary_records`;
CREATE TABLE `worker_salary_records` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `worker_id` BIGINT(20) UNSIGNED NOT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `period_start` DATE NOT NULL,
  `period_end` DATE NOT NULL,
  `working_days` INT(11) NOT NULL DEFAULT 0,
  `absent_days` INT(11) NOT NULL DEFAULT 0,
  `gross_salary` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `deductions` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `net_salary` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
  `paid_at` TIMESTAMP NULL DEFAULT NULL,
  `paid_by` BIGINT(20) UNSIGNED DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for `workers`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `workers`;
CREATE TABLE `workers` (
  `id` BIGINT(20) UNSIGNED AUTO_INCREMENT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `nid_number` VARCHAR(255) DEFAULT NULL,
  `category_id` BIGINT(20) UNSIGNED DEFAULT NULL,
  `location_id` BIGINT(20) UNSIGNED NOT NULL,
  `daily_rate` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `salary_type` VARCHAR(255) NOT NULL DEFAULT 'daily',
  `status` VARCHAR(255) NOT NULL DEFAULT 'active',
  `joined_at` DATE DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
