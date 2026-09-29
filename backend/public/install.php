<?php
/**
 * UICS Web Installer — install.php
 * ─────────────────────────────────────────────────────────────────────────────
 * Access this file at: https://api.yourdomain.com/install.php
 *
 * This file handles the initial setup of the Laravel application on cPanel
 * shared hosting where terminal access is not available.
 *
 * ⚠ SECURITY: This file deletes itself after successful installation.
 *   If it cannot self-delete, manually delete it via cPanel File Manager.
 * ─────────────────────────────────────────────────────────────────────────────
 */

define('INSTALLER_VERSION', '1.0.0');
define('BASE_PATH', dirname(__DIR__));

// ── Show errors so we can debug ──────────────────────────────────────────────
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);


// ── Security: Basic protection against browser caching of credentials ────────
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');

// ── No sessions needed — we pass DB data via hidden form fields ───────────────

$step = $_POST['step'] ?? $_GET['step'] ?? 1;
$errors = [];
$success = false;
$message = '';

// ── Step logic ────────────────────────────────────────────────────────────────

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    switch ((int)$step) {
        case 2:
            // Test DB connection
            $result = testDbConnection(
                $_POST['db_host'],
                $_POST['db_name'],
                $_POST['db_user'],
                $_POST['db_pass'],
                (int)$_POST['db_port']
            );
            if ($result === true) {
                // Store in $savedPost so we can render hidden fields in step 3
                $savedPost = $_POST;
                $step = 3;
            } else {
                $errors[] = 'Database connection failed: ' . $result;
                $step = 2;
            }
            break;

        case 3:
            // Run installation — DB credentials passed via hidden POST fields
            $d = $_POST;
            $result = runInstallation($d, $_POST);
            if ($result['success']) {
                $success = true;
                $message = $result['message'];
                $step = 4; // done
            } else {
                $errors = $result['errors'];
                $step = 3;
            }
            break;
    }
}

// ── Functions ─────────────────────────────────────────────────────────────────

function testDbConnection(string $host, string $db, string $user, string $pass, int $port = 3306): bool|string
{
    try {
        $pdo = new PDO(
            "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4",
            $user,
            $pass,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]
        );
        return true;
    } catch (PDOException $e) {
        return $e->getMessage();
    }
}

function generateAppKey(): string
{
    return 'base64:' . base64_encode(random_bytes(32));
}

function writeEnvFile(array $d, array $admin): bool
{
    $appKey    = generateAppKey();
    $appUrl    = rtrim($d['app_url'], '/');
    $frontUrl  = rtrim($d['frontend_url'], '/');

    $env = <<<ENV
APP_NAME="{$d['app_name']}"
APP_ENV=production
APP_KEY={$appKey}
APP_DEBUG=false
APP_URL={$appUrl}

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST={$d['db_host']}
DB_PORT={$d['db_port']}
DB_DATABASE={$d['db_name']}
DB_USERNAME={$d['db_user']}
DB_PASSWORD={$d['db_pass']}

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=database
SESSION_DRIVER=file
SESSION_LIFETIME=120

FRONTEND_URL={$frontUrl}
SANCTUM_STATEFUL_DOMAINS={$frontUrl}

SUPER_ADMIN_EMAIL={$admin['admin_email']}
SUPER_ADMIN_PASSWORD={$admin['admin_password']}

MAIL_MAILER=smtp
MAIL_HOST=mail.yourdomain.com
MAIL_PORT=465
MAIL_USERNAME=noreply@yourdomain.com
MAIL_PASSWORD=
MAIL_ENCRYPTION=ssl
MAIL_FROM_ADDRESS="noreply@yourdomain.com"
MAIL_FROM_NAME="{$d['app_name']}"
ENV;

    return file_put_contents(BASE_PATH . '/.env', $env) !== false;
}

function runMigrations(PDO $pdo): array
{
    $errors = [];
    $sqls = getMigrationSQL();

    foreach ($sqls as $name => $sql) {
        try {
            $pdo->exec($sql);
        } catch (PDOException $e) {
            // Ignore "table already exists" errors
            if (strpos($e->getMessage(), 'already exists') === false) {
                $errors[] = "Migration [{$name}]: " . $e->getMessage();
            }
        }
    }

    // Record migrations in the migrations table
    $pdo->exec("CREATE TABLE IF NOT EXISTS `migrations` (
        `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        `migration` VARCHAR(255) NOT NULL,
        `batch` INT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    foreach (array_keys($sqls) as $name) {
        $stmt = $pdo->prepare("INSERT IGNORE INTO migrations (migration, batch) VALUES (?, 1)");
        $stmt->execute([$name]);
    }

    return $errors;
}

function runSeeders(PDO $pdo, string $adminEmail, string $adminPassword): array
{
    $errors = [];

    // Permissions (43 from DATABASE_SCHEMA.md)
    $permissions = [
        'dashboard.view',
        'materials.view', 'materials.create', 'materials.edit', 'materials.delete',
        'materials.adjust_stock', 'materials.purchase_orders.manage',
        'workers.view', 'workers.create', 'workers.edit', 'workers.delete',
        'workers.attendance.manage', 'workers.payroll.manage',
        'production.work_orders.manage',
        'products.view', 'products.create', 'products.edit', 'products.delete',
        'products.stock.adjust', 'products.stock.transfer',
        'ecommerce.catalog.manage', 'ecommerce.coupons.manage',
        'ecommerce.reviews.moderate', 'ecommerce.settings.manage',
        'pos.sell', 'pos.register.manage', 'pos.returns.manage',
        'orders.view', 'orders.manage', 'orders.refund',
        'customers.view', 'customers.manage',
        'finance.expenses.manage', 'finance.supplier_payments.manage',
        'finance.payroll_payments.manage', 'finance.reports.view',
        'reports.view',
        'locations.manage',
        'users.manage', 'roles.manage',
        'settings.integrations.manage', 'settings.general.manage',
        'activity_log.view',
    ];

    try {
        // Insert permissions
        $stmt = $pdo->prepare("INSERT IGNORE INTO permissions (name, guard_name, created_at, updated_at) VALUES (?, 'web', NOW(), NOW())");
        foreach ($permissions as $perm) {
            $stmt->execute([$perm]);
        }

        // Create super_admin role
        $pdo->exec("INSERT IGNORE INTO roles (name, guard_name, created_at, updated_at) VALUES ('super_admin', 'web', NOW(), NOW())");
        $roleRow = $pdo->query("SELECT id FROM roles WHERE name='super_admin' LIMIT 1")->fetch();
        $roleId  = $roleRow['id'];

        // Assign all permissions to super_admin role
        $permRows = $pdo->query("SELECT id FROM permissions WHERE guard_name='web'")->fetchAll();
        $stmt = $pdo->prepare("INSERT IGNORE INTO role_has_permissions (permission_id, role_id) VALUES (?, ?)");
        foreach ($permRows as $p) {
            $stmt->execute([$p['id'], $roleId]);
        }

        // Create default location
        $pdo->exec("INSERT IGNORE INTO locations (name, type, address, is_active, is_default, created_at, updated_at)
            VALUES ('Main Store', 'both', 'Dhaka, Bangladesh', 1, 1, NOW(), NOW())");

        // Create Super Admin user
        $hashedPassword = password_hash($adminPassword, PASSWORD_BCRYPT, ['cost' => 12]);
        $stmt = $pdo->prepare("INSERT IGNORE INTO users (name, email, password, status, email_verified_at, created_at, updated_at)
            VALUES ('Super Admin', ?, ?, 'active', NOW(), NOW(), NOW())");
        $stmt->execute([$adminEmail, $hashedPassword]);
        $userId = $pdo->lastInsertId();

        if (!$userId) {
            // User already existed
            $row    = $pdo->prepare("SELECT id FROM users WHERE email=? LIMIT 1");
            $row->execute([$adminEmail]);
            $userId = $row->fetchColumn();
        }

        // Assign super_admin role to user
        $stmt = $pdo->prepare("INSERT IGNORE INTO model_has_roles (role_id, model_type, model_id) VALUES (?, 'App\\\\Models\\\\User', ?)");
        $stmt->execute([$roleId, $userId]);

    } catch (PDOException $e) {
        $errors[] = 'Seeder error: ' . $e->getMessage();
    }

    return $errors;
}

function runInstallation(array $d, array $admin): array
{
    $errors = [];

    // 1. Write .env
    if (!writeEnvFile($d, $admin)) {
        return ['success' => false, 'errors' => ['Could not write .env file. Check file permissions (backend directory needs write access).']];
    }

    // 2. Create storage directories
    $dirs = [
        BASE_PATH . '/storage/framework/cache/data',
        BASE_PATH . '/storage/framework/sessions',
        BASE_PATH . '/storage/framework/views',
        BASE_PATH . '/storage/logs',
        BASE_PATH . '/bootstrap/cache',
    ];
    foreach ($dirs as $dir) {
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
    }

    // 3. Connect to DB
    try {
        $pdo = new PDO(
            "mysql:host={$d['db_host']};port={$d['db_port']};dbname={$d['db_name']};charset=utf8mb4",
            $d['db_user'],
            $d['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
    } catch (PDOException $e) {
        return ['success' => false, 'errors' => ['DB connection failed: ' . $e->getMessage()]];
    }

    // 4. Run migrations
    $migErrors = runMigrations($pdo);
    $errors    = array_merge($errors, $migErrors);

    // 5. Seed
    $seedErrors = runSeeders($pdo, $admin['admin_email'], $admin['admin_password']);
    $errors     = array_merge($errors, $seedErrors);

    if (!empty($errors)) {
        return ['success' => false, 'errors' => $errors];
    }

    // 6. Self-delete
    $selfDeleted = @unlink(__FILE__);

    return [
        'success' => true,
        'message' => 'Installation complete! ' . ($selfDeleted ? 'installer.php was deleted automatically.' : '⚠ Please manually delete install.php via File Manager.'),
    ];
}

// ── Migration SQL ─────────────────────────────────────────────────────────────

function getMigrationSQL(): array
{
    return [
        '2026_01_01_000001_create_locations_table' => "
            CREATE TABLE IF NOT EXISTS `locations` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `name` VARCHAR(255) NOT NULL,
                `type` ENUM('warehouse','shop','both') NOT NULL DEFAULT 'both',
                `address` TEXT NULL,
                `phone` VARCHAR(30) NULL,
                `is_active` TINYINT(1) NOT NULL DEFAULT 1,
                `is_default` TINYINT(1) NOT NULL DEFAULT 0,
                `created_at` TIMESTAMP NULL,
                `updated_at` TIMESTAMP NULL,
                `deleted_at` TIMESTAMP NULL,
                INDEX `locations_is_active_index` (`is_active`),
                INDEX `locations_is_default_index` (`is_default`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000002_create_users_table' => "
            CREATE TABLE IF NOT EXISTS `users` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `name` VARCHAR(255) NOT NULL,
                `email` VARCHAR(255) NOT NULL,
                `email_verified_at` TIMESTAMP NULL,
                `password` VARCHAR(255) NULL,
                `phone` VARCHAR(30) NULL,
                `avatar` VARCHAR(255) NULL,
                `google_id` VARCHAR(255) NULL,
                `status` ENUM('active','inactive') NOT NULL DEFAULT 'active',
                `last_login_at` TIMESTAMP NULL,
                `remember_token` VARCHAR(100) NULL,
                `created_at` TIMESTAMP NULL,
                `updated_at` TIMESTAMP NULL,
                `deleted_at` TIMESTAMP NULL,
                UNIQUE KEY `users_email_unique` (`email`),
                UNIQUE KEY `users_google_id_unique` (`google_id`),
                INDEX `users_status_index` (`status`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000002b_create_password_reset_tokens' => "
            CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
                `email` VARCHAR(255) NOT NULL,
                `token` VARCHAR(255) NOT NULL,
                `created_at` TIMESTAMP NULL,
                PRIMARY KEY (`email`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000002c_create_sessions' => "
            CREATE TABLE IF NOT EXISTS `sessions` (
                `id` VARCHAR(255) NOT NULL PRIMARY KEY,
                `user_id` BIGINT UNSIGNED NULL,
                `ip_address` VARCHAR(45) NULL,
                `user_agent` TEXT NULL,
                `payload` LONGTEXT NOT NULL,
                `last_activity` INT NOT NULL,
                INDEX `sessions_user_id_index` (`user_id`),
                INDEX `sessions_last_activity_index` (`last_activity`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000003_create_permissions_table' => "
            CREATE TABLE IF NOT EXISTS `permissions` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `name` VARCHAR(255) NOT NULL,
                `guard_name` VARCHAR(255) NOT NULL,
                `created_at` TIMESTAMP NULL,
                `updated_at` TIMESTAMP NULL,
                UNIQUE KEY `permissions_name_guard_name_unique` (`name`,`guard_name`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000003b_create_roles_table' => "
            CREATE TABLE IF NOT EXISTS `roles` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `name` VARCHAR(255) NOT NULL,
                `guard_name` VARCHAR(255) NOT NULL,
                `created_at` TIMESTAMP NULL,
                `updated_at` TIMESTAMP NULL,
                UNIQUE KEY `roles_name_guard_name_unique` (`name`,`guard_name`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000003c_create_model_has_permissions' => "
            CREATE TABLE IF NOT EXISTS `model_has_permissions` (
                `permission_id` BIGINT UNSIGNED NOT NULL,
                `model_type` VARCHAR(255) NOT NULL,
                `model_id` BIGINT UNSIGNED NOT NULL,
                PRIMARY KEY (`permission_id`,`model_id`,`model_type`),
                INDEX `model_has_permissions_model_id_model_type_index` (`model_id`,`model_type`),
                CONSTRAINT `model_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000003d_create_model_has_roles' => "
            CREATE TABLE IF NOT EXISTS `model_has_roles` (
                `role_id` BIGINT UNSIGNED NOT NULL,
                `model_type` VARCHAR(255) NOT NULL,
                `model_id` BIGINT UNSIGNED NOT NULL,
                PRIMARY KEY (`role_id`,`model_id`,`model_type`),
                INDEX `model_has_roles_model_id_model_type_index` (`model_id`,`model_type`),
                CONSTRAINT `model_has_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000003e_create_role_has_permissions' => "
            CREATE TABLE IF NOT EXISTS `role_has_permissions` (
                `permission_id` BIGINT UNSIGNED NOT NULL,
                `role_id` BIGINT UNSIGNED NOT NULL,
                PRIMARY KEY (`permission_id`,`role_id`),
                CONSTRAINT `role_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE,
                CONSTRAINT `role_has_permissions_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000004_create_personal_access_tokens' => "
            CREATE TABLE IF NOT EXISTS `personal_access_tokens` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `tokenable_type` VARCHAR(255) NOT NULL,
                `tokenable_id` BIGINT UNSIGNED NOT NULL,
                `name` VARCHAR(255) NOT NULL,
                `token` VARCHAR(64) NOT NULL,
                `abilities` TEXT NULL,
                `last_used_at` TIMESTAMP NULL,
                `expires_at` TIMESTAMP NULL,
                `created_at` TIMESTAMP NULL,
                `updated_at` TIMESTAMP NULL,
                UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
                INDEX `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000005_create_jobs_table' => "
            CREATE TABLE IF NOT EXISTS `jobs` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `queue` VARCHAR(255) NOT NULL,
                `payload` LONGTEXT NOT NULL,
                `attempts` TINYINT UNSIGNED NOT NULL,
                `reserved_at` INT UNSIGNED NULL,
                `available_at` INT UNSIGNED NOT NULL,
                `created_at` INT UNSIGNED NOT NULL,
                INDEX `jobs_queue_index` (`queue`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000005b_create_failed_jobs_table' => "
            CREATE TABLE IF NOT EXISTS `failed_jobs` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `uuid` VARCHAR(255) NOT NULL,
                `connection` TEXT NOT NULL,
                `queue` TEXT NOT NULL,
                `payload` LONGTEXT NOT NULL,
                `exception` LONGTEXT NOT NULL,
                `failed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
        '2026_01_01_000006_create_activity_log_table' => "
            CREATE TABLE IF NOT EXISTS `activity_log` (
                `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                `log_name` VARCHAR(255) NULL,
                `description` TEXT NOT NULL,
                `subject_type` VARCHAR(255) NULL,
                `subject_id` BIGINT UNSIGNED NULL,
                `event` VARCHAR(255) NULL,
                `causer_type` VARCHAR(255) NULL,
                `causer_id` BIGINT UNSIGNED NULL,
                `properties` JSON NULL,
                `batch_uuid` CHAR(36) NULL,
                `created_at` TIMESTAMP NULL,
                `updated_at` TIMESTAMP NULL,
                INDEX `activity_log_log_name_index` (`log_name`),
                INDEX `subject` (`subject_type`,`subject_id`),
                INDEX `causer` (`causer_type`,`causer_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ",
    ];
}

// ── HTML Output ───────────────────────────────────────────────────────────────
?><!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>UICS Installer</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 40px; width: 100%; max-width: 560px; }
        .logo { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; }
        .logo-icon { width: 44px; height: 44px; background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
        .logo h1 { font-size: 22px; font-weight: 700; color: #f1f5f9; }
        .logo span { font-size: 13px; color: #94a3b8; display: block; margin-top: 2px; }
        .steps { display: flex; gap: 8px; margin-bottom: 32px; }
        .step { flex: 1; height: 4px; border-radius: 2px; background: #334155; }
        .step.active { background: #6366f1; }
        .step.done { background: #22c55e; }
        h2 { font-size: 18px; font-weight: 600; color: #f1f5f9; margin-bottom: 8px; }
        p.sub { color: #94a3b8; font-size: 14px; margin-bottom: 24px; }
        .field { margin-bottom: 16px; }
        label { display: block; font-size: 13px; font-weight: 500; color: #cbd5e1; margin-bottom: 6px; }
        input[type=text], input[type=email], input[type=password], input[type=number], input[type=url] {
            width: 100%; padding: 10px 14px; background: #0f172a; border: 1px solid #334155;
            border-radius: 8px; color: #f1f5f9; font-size: 14px; outline: none;
            transition: border-color .2s;
        }
        input:focus { border-color: #6366f1; }
        .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .btn { width: 100%; padding: 12px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 8px; transition: opacity .2s; }
        .btn:hover { opacity: .9; }
        .errors { background: #450a0a; border: 1px solid #7f1d1d; border-radius: 8px; padding: 16px; margin-bottom: 20px; }
        .errors p { color: #fca5a5; font-size: 13px; margin-bottom: 4px; }
        .success { background: #052e16; border: 1px solid #14532d; border-radius: 8px; padding: 24px; text-align: center; }
        .success h2 { color: #4ade80; margin-bottom: 12px; }
        .success p { color: #86efac; font-size: 14px; line-height: 1.6; }
        .success .warn { color: #fbbf24; background: #451a03; border: 1px solid #92400e; border-radius: 6px; padding: 12px; margin-top: 16px; font-size: 13px; }
        .note { background: #1e3a5f; border: 1px solid #1e4d8c; border-radius: 8px; padding: 14px; font-size: 13px; color: #93c5fd; margin-bottom: 20px; line-height: 1.6; }
    </style>
</head>
<body>
<div class="card">
    <div class="logo">
        <div class="logo-icon">🧵</div>
        <div>
            <h1>UICS Installer</h1>
            <span>Universal Inventory & Commerce System</span>
        </div>
    </div>

    <div class="steps">
        <div class="step <?= $step >= 1 ? ($step > 1 ? 'done' : 'active') : '' ?>"></div>
        <div class="step <?= $step >= 2 ? ($step > 2 ? 'done' : 'active') : '' ?>"></div>
        <div class="step <?= $step >= 3 ? ($step > 3 ? 'done' : 'active') : '' ?>"></div>
        <div class="step <?= $step >= 4 ? 'done' : '' ?>"></div>
    </div>

    <?php if (!empty($errors)): ?>
        <div class="errors">
            <?php foreach ($errors as $e): ?>
                <p>⚠ <?= htmlspecialchars($e) ?></p>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>

    <?php if ($step == 4): ?>
        <!-- Step 4: Done -->
        <div class="success">
            <h2>✅ Installation Complete!</h2>
            <p><?= htmlspecialchars($message) ?></p>
            <div class="warn">
                <strong>⚠ Next steps:</strong><br>
                1. Delete <code>install.php</code> via File Manager if not auto-deleted<br>
                2. Log in at <strong>yourdomain.com/admin/login</strong><br>
                3. Change your Super Admin password immediately<br>
                4. Set up the cPanel Cron Job for the queue worker
            </div>
        </div>

    <?php elseif ($step == 3): ?>
        <!-- Step 3: Admin setup -->
        <h2>Admin Account</h2>
        <p class="sub">Create the Super Admin account for the dashboard.</p>
        <form method="post">
            <input type="hidden" name="step" value="3">
            <?php
            // Pass all DB & app config as hidden fields (no sessions needed)
            $passFields = ['app_name','app_url','frontend_url','db_host','db_port','db_name','db_user','db_pass'];
            $src = $savedPost ?? $_POST;
            foreach ($passFields as $f) {
                if (isset($src[$f])) {
                    echo '<input type="hidden" name="'.htmlspecialchars($f).'" value="'.htmlspecialchars($src[$f]).'">';
                }
            }
            ?>
            <div class="field">
                <label>Admin Email</label>
                <input type="email" name="admin_email" required placeholder="admin@yourdomain.com" value="<?= htmlspecialchars($_POST['admin_email'] ?? '') ?>">
            </div>
            <div class="field">
                <label>Admin Password <small style="color:#64748b">(min 8 chars, mixed case + number)</small></label>
                <input type="password" name="admin_password" required minlength="8" placeholder="StrongPassword@123">
            </div>
            <button class="btn" type="submit">🚀 Install Now</button>
        </form>


    <?php elseif ($step == 2): ?>
        <!-- Step 2: DB + App config -->
        <h2>Application Settings</h2>
        <p class="sub">Enter your cPanel database credentials and domain info.</p>
        <form method="post">
            <input type="hidden" name="step" value="2">
            <div class="field">
                <label>App Name</label>
                <input type="text" name="app_name" required value="<?= htmlspecialchars($_POST['app_name'] ?? 'Mirfashion UICS') ?>">
            </div>
            <div class="field">
                <label>API URL (this domain)</label>
                <input type="url" name="app_url" required placeholder="https://api.yourdomain.com" value="<?= htmlspecialchars($_POST['app_url'] ?? 'https://') ?>">
            </div>
            <div class="field">
                <label>Frontend URL (storefront domain)</label>
                <input type="url" name="frontend_url" required placeholder="https://yourdomain.com" value="<?= htmlspecialchars($_POST['frontend_url'] ?? 'https://') ?>">
            </div>
            <div class="field">
                <label>Database Host</label>
                <input type="text" name="db_host" required value="<?= htmlspecialchars($_POST['db_host'] ?? 'localhost') ?>">
            </div>
            <div class="row2">
                <div class="field">
                    <label>Database Name</label>
                    <input type="text" name="db_name" required placeholder="cpanel_dbname" value="<?= htmlspecialchars($_POST['db_name'] ?? '') ?>">
                </div>
                <div class="field">
                    <label>Port</label>
                    <input type="number" name="db_port" value="<?= htmlspecialchars($_POST['db_port'] ?? '3306') ?>">
                </div>
            </div>
            <div class="field">
                <label>Database Username</label>
                <input type="text" name="db_user" required placeholder="cpanel_dbuser" value="<?= htmlspecialchars($_POST['db_user'] ?? '') ?>">
            </div>
            <div class="field">
                <label>Database Password</label>
                <input type="password" name="db_pass" required>
            </div>
            <button class="btn" type="submit">Test Connection & Continue →</button>
        </form>

    <?php else: ?>
        <!-- Step 1: Welcome -->
        <h2>Welcome to UICS</h2>
        <p class="sub">This installer sets up your database, permissions, and Super Admin account. It takes about 30 seconds.</p>
        <div class="note">
            📋 <strong>Before you begin:</strong><br>
            • Create a MySQL database in cPanel (MySQL Databases)<br>
            • Make sure the <code>vendor/</code> folder is present (deployed via GitHub Actions)<br>
            • Have your database credentials ready
        </div>
        <a href="?step=2" class="btn" style="display:block;text-align:center;text-decoration:none;">Get Started →</a>

    <?php endif; ?>
</div>
</body>
</html>
