"""
Stylish Case BD (UICS) — Production cPanel Deployment Zip Packager

Creates clean, security-hardened cPanel upload archives:
  1. stylishcase_frontend_cpanel.zip  -> extract inside public_html/
  2. stylishcase_backend_cpanel.zip   -> extract inside /home/<username>/stylishcase/ (BESIDE public_html/)

Automatically excludes secrets (.env), test suites, debug scripts, git metadata,
SQLite databases, and temporary log/cache files.
"""

import os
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

    b_size_mb = os.path.getsize(backend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Backend Zip Created: {backend_zip_path} ({b_size_mb:.2f} MB, {count} files)")
else:
    print("[ERROR] backend directory does not exist!")

print("\n--- Packaging Complete! ---")
print("Upload Reminder:")
print("  1. Extract stylishcase_frontend_cpanel.zip inside public_html/")
print("  2. Extract stylishcase_backend_cpanel.zip inside /home/<username>/stylishcase/ (beside public_html)")
print("  3. Import stylishcase_database.sql in cPanel phpMyAdmin")
print("  4. Copy .env.example to .env inside /home/<username>/stylishcase/ and set fresh keys + DB credentials")
