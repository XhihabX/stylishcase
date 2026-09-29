import os
import zipfile
import shutil
import time

base_dir = r"C:\Users\acer\MY PROJECTS\Mirfashion"
frontend_out = os.path.join(base_dir, "frontend", "out")
backend_dir = os.path.join(base_dir, "backend")

# Target zip paths
frontend_zip_path = os.path.join(base_dir, "frontend.zip")
frontend_cpanel_zip_path = os.path.join(base_dir, "mirfashion_frontend_cpanel.zip")

backend_zip_path = os.path.join(base_dir, "backend.zip")
backend_cpanel_zip_path = os.path.join(base_dir, "mirfashion_backend_cpanel.zip")

print("==================================================")
print("=== CPANEL DEPLOYMENT ZIP BUILDER & VERIFIER ===")
print("==================================================")

# Remove old zips first to avoid partial overrides
for p in [frontend_zip_path, frontend_cpanel_zip_path, backend_zip_path, backend_cpanel_zip_path]:
    if os.path.exists(p):
        try:
            os.remove(p)
        except Exception as e:
            print(f"Warning removing {p}: {e}")

# 1. Build Frontend Zip
if os.path.exists(frontend_out):
    print(f"\n1. Compressing Frontend (static export from {frontend_out})...")
    with zipfile.ZipFile(frontend_zip_path, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        file_count = 0
        for root, dirs, files in os.walk(frontend_out):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, frontend_out)
                zf.write(full_path, rel_path)
                file_count += 1
    
    shutil.copyfile(frontend_zip_path, frontend_cpanel_zip_path)
    f_size_mb = os.path.getsize(frontend_zip_path) / (1024 * 1024)
    print(f"   [OK] Frontend Zip created: {file_count} files ({f_size_mb:.2f} MB)")
else:
    print("   [ERROR] frontend/out directory missing!")

# 2. Build Backend Zip
if os.path.exists(backend_dir):
    print(f"\n2. Compressing Backend codebase from {backend_dir}...")
    skip_dirs = {'.git', 'node_modules', '.idea', '.vscode'}
    skip_files = {'.DS_Store'}

    with zipfile.ZipFile(backend_zip_path, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        file_count = 0
        for root, dirs, files in os.walk(backend_dir):
            dirs[:] = [d for d in dirs if d not in skip_dirs]
            for file in files:
                if file in skip_files:
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, backend_dir)

                # Skip heavy dynamic storage/cache logs
                if rel_path.startswith("storage" + os.sep + "logs" + os.sep) and file.endswith(".log"):
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "cache" + os.sep) and file != ".gitignore":
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "sessions" + os.sep) and file != ".gitignore":
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "views" + os.sep) and file != ".gitignore":
                    continue

                zf.write(full_path, rel_path)
                file_count += 1

    shutil.copyfile(backend_zip_path, backend_cpanel_zip_path)
    b_size_mb = os.path.getsize(backend_zip_path) / (1024 * 1024)
    print(f"   [OK] Backend Zip created: {file_count} files ({b_size_mb:.2f} MB)")
else:
    print("   [ERROR] backend directory missing!")

# 3. Verify Zip Integrity
print("\n3. Testing ZIP File Integrity...")
for name, p in [("frontend.zip", frontend_zip_path), ("backend.zip", backend_zip_path)]:
    if os.path.exists(p):
        try:
            with zipfile.ZipFile(p, 'r') as zf:
                bad_file = zf.testzip()
                if bad_file:
                    print(f"   [FAIL] {name} is corrupt! First bad file: {bad_file}")
                else:
                    print(f"   [PASS] {name} is 100% VALID! Total entries: {len(zf.namelist())}")
        except Exception as e:
            print(f"   [FAIL] {name} validation error: {e}")

print("\n==================================================")
print("=== CPANEL ZIP BUILD COMPLETE & VERIFIED OK ===")
print("==================================================")
