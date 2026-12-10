"""
Stylish Case BD (UICS) — Production cPanel Deployment Zip Packager

Creates clean, security-hardened cPanel upload archives:
  1. stylishcase_frontend_cpanel.zip  -> extract inside public_html/
  2. stylishcase_backend_cpanel.zip   -> extract inside /home/<username>/stylishcase/ (BESIDE public_html/)

Automatically excludes secrets (.env), test suites, debug scripts, git metadata,
SQLite databases, and temporary log/cache files.
"""

import base64
import os
import secrets
import zipfile

base_dir = os.path.dirname(os.path.abspath(__file__))
frontend_out = os.path.join(base_dir, "frontend", "out")
backend_dir = os.path.join(base_dir, "backend")

frontend_zip_path = os.path.join(base_dir, "stylishcase_frontend_cpanel.zip")
backend_zip_path = os.path.join(base_dir, "stylishcase_backend_cpanel.zip")

print("--- Stylish Case BD: Starting cPanel Deployment Zip Packaging ---")

# 1. Package Frontend Static Export (frontend/out -> public_html/)
if os.path.exists(frontend_out):
    print(f"Packaging Frontend static export from: {frontend_out}")
    blocked_frontend_files = {"fix_env.php", ".DS_Store", "Thumbs.db"}
    count = 0
    with zipfile.ZipFile(frontend_zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(frontend_out):
            for file in files:
                if file in blocked_frontend_files:
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, frontend_out)
                zf.write(full_path, rel_path)
                count += 1

    f_size_mb = os.path.getsize(frontend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Frontend Zip Created: {frontend_zip_path} ({f_size_mb:.2f} MB, {count} files)")
else:
    print("[ERROR] frontend/out directory does not exist! Run 'npm run build' in frontend/ first.")

# 2. Package Backend Laravel Engine (backend/ -> ../stylishcase/)
if os.path.exists(backend_dir):
    print(f"\nPackaging Backend codebase from: {backend_dir}")
    skip_dirs = {".git", "node_modules", ".idea", ".vscode", "tests"}
    skip_files = {
        ".DS_Store",
        "Thumbs.db",
        ".env",
        ".env.cpanel",
        ".env.production",
        ".env.backup",
        "composer-setup.php",
        "composer.phar",
        "phpunit.xml",
    }
    allowed_public_php = {"index.php"}
    count = 0

    with zipfile.ZipFile(backend_zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(backend_dir):
            dirs[:] = [d for d in dirs if d not in skip_dirs]

            for file in files:
                if file in skip_files or file.endswith(".sqlite"):
                    continue

                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, backend_dir)
                norm_rel = rel_path.replace("\\", "/")

                # Security guard: never package any PHP file in backend/public/ except index.php
                if norm_rel.startswith("public/") and file.endswith(".php") and file not in allowed_public_php:
                    print(f"  [SECURITY SKIP] Blocked stray public PHP script: {norm_rel}")
                    continue

                # Skip logs, local test uploads, and ephemeral framework cache/sessions/views
                if norm_rel.startswith("storage/logs/") and file.endswith(".log"):
                    continue
                if norm_rel.startswith("storage/app/public/") and file != ".gitignore":
                    continue
                if norm_rel.startswith("storage/framework/cache/") and file != ".gitignore":
                    continue
                if norm_rel.startswith("storage/framework/sessions/") and file != ".gitignore":
                    continue
                if norm_rel.startswith("storage/framework/views/") and file != ".gitignore":
                    continue
                if norm_rel.startswith("bootstrap/cache/") and file.endswith(".php"):
                    continue

                zf.write(full_path, rel_path)
                count += 1

        # Guarantee all required Laravel runtime folders exist on zero-Terminal cPanel extract
        existing_entries = set(zf.namelist())
        required_runtime_dirs = [
            "storage/framework/cache/data",
            "storage/framework/sessions",
            "storage/framework/views",
            "storage/logs",
            "storage/app/public",
            "bootstrap/cache",
        ]
        for rdir in required_runtime_dirs:
            marker = f"{rdir}/.gitkeep"
            if marker not in existing_entries:
                zf.writestr(marker, "")
                count += 1

        # Inject a ready-to-edit production .env directly into the zip (never written to Git tree)
        # with fresh cryptographically random APP_KEY and SYSTEM_MIGRATE_KEY so zero Terminal commands are needed.
        app_key = "base64:" + base64.b64encode(secrets.token_bytes(32)).decode("ascii")
        migrate_key = secrets.token_hex(24)
        cpanel_env = f"""# =====================================================================
# Stylish Case BD — Ready-to-Use cPanel Production .env (Zero Terminal)
# ONLY edit the 3 MySQL lines below (DB_DATABASE, DB_USERNAME, DB_PASSWORD)
# using cPanel File Manager -> Right-click .env -> Edit -> Save!
# =====================================================================

# 1. CPANEL MYSQL DATABASE (Edit these 3 lines with your cPanel DB details)
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_cpanel_db_name
DB_USERNAME=your_cpanel_db_user
DB_PASSWORD="your_cpanel_db_password"

# 2. APPLICATION & DOMAIN (Pre-configured for production)
APP_NAME="Stylish Case BD"
APP_ENV=production
APP_KEY={app_key}
APP_DEBUG=false
APP_URL=https://stylishcasebd.com

# 3. FRONTEND & CORS DOMAINS
FRONTEND_URL=https://stylishcasebd.com
ADMIN_URL=https://stylishcasebd.com
SANCTUM_STATEFUL_DOMAINS=stylishcasebd.com,www.stylishcasebd.com
SANCTUM_TOKEN_EXPIRY=43200

# 4. SERVER CACHE, SESSION & QUEUE (Shared-hosting safe, zero cron required)
BROADCAST_DRIVER=log
CACHE_DRIVER=file
CACHE_STORE=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120
LOG_CHANNEL=daily
LOG_LEVEL=error

# 5. MAIL / SMTP (Optional: fill in cPanel Email details for Forgot Password emails)
MAIL_MAILER=smtp
MAIL_HOST=mail.stylishcasebd.com
MAIL_PORT=465
MAIL_USERNAME=noreply@stylishcasebd.com
MAIL_PASSWORD=""
MAIL_ENCRYPTION=ssl
MAIL_FROM_ADDRESS=noreply@stylishcasebd.com
MAIL_FROM_NAME="Stylish Case BD"

# 6. SECURITY & MONITORING
SYSTEM_MIGRATE_KEY={migrate_key}
SENTRY_LARAVEL_DSN=

# 7. COURIER & MARKETING INTEGRATIONS (Optional — can also be set in Admin -> Settings)
STEADFAST_BASE_URL=https://portal.packzy.com/api/v1
STEADFAST_API_KEY=
STEADFAST_SECRET_KEY=
STEADFAST_WEBHOOK_SECRET=
BDCOURIER_BASE_URL=https://api.bdcourier.com
BDCOURIER_API_KEY=
FACEBOOK_PIXEL_ID=
FACEBOOK_CAPI_TOKEN=
FACEBOOK_TEST_EVENT_CODE=
"""
        # Safe Re-Deploy Guard: by default write .env.cpanel.example so extracting an update zip
        # NEVER overwrites a live production .env or rotates APP_KEY (which breaks encrypted settings).
        # Pass --initial-install to embed .env directly for a brand-new server setup.
        import sys
        initial_install = "--initial-install" in sys.argv
        env_filename = ".env" if initial_install else ".env.cpanel.example"
        zf.writestr(env_filename, cpanel_env)
        count += 1
        if initial_install:
            print("  [INFO] Embedded production .env (--initial-install mode) with fresh APP_KEY + SYSTEM_MIGRATE_KEY.")
        else:
            print("  [INFO] Embedded .env.cpanel.example (safe update mode — will NOT overwrite existing live .env / APP_KEY).")

    b_size_mb = os.path.getsize(backend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Backend Zip Created: {backend_zip_path} ({b_size_mb:.2f} MB, {count} files)")
else:
    print("[ERROR] backend directory does not exist!")

print("\n--- Packaging Complete! ---")
print("Zero-Terminal cPanel Upload Steps:")
print("  1. Extract stylishcase_frontend_cpanel.zip inside public_html/")
print("  2. Extract stylishcase_backend_cpanel.zip inside /home/<username>/stylishcase/ (beside public_html)")
print("  3. Import stylishcase_database.sql in cPanel phpMyAdmin")
print("  4. In cPanel File Manager, open /home/<username>/stylishcase/.env and update DB_DATABASE, DB_USERNAME, DB_PASSWORD")
