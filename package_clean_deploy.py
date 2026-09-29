import os
import zipfile
import shutil

base_dir = r"C:\Users\acer\MY PROJECTS\Mirfashion"
frontend_out = os.path.join(base_dir, "frontend", "out")
backend_dir = os.path.join(base_dir, "backend")

# Target zip paths
frontend_zip_path = os.path.join(base_dir, "frontend.zip")
frontend_cpanel_zip_path = os.path.join(base_dir, "mirfashion_frontend_cpanel.zip")
backend_update_path = os.path.join(base_dir, "backend_update.zip")

print("--- 1. Packaging Frontend (frontend/out) ---", flush=True)
if os.path.exists(frontend_out):
    count = 0
    with zipfile.ZipFile(frontend_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(frontend_out):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, frontend_out)
                zf.write(full_path, rel_path)
                count += 1
    shutil.copyfile(frontend_zip_path, frontend_cpanel_zip_path)
    f_size_mb = os.path.getsize(frontend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Packaged {count} files into frontend.zip ({f_size_mb:.2f} MB)", flush=True)
    print(f"[SUCCESS] Copied to mirfashion_frontend_cpanel.zip", flush=True)
else:
    print("[ERROR] frontend/out directory does not exist!", flush=True)

print("\n--- 2. Packaging Backend Update (Code Only) ---", flush=True)
include_dirs = {'app', 'routes', 'database', 'config', 'bootstrap', 'public', 'resources'}
include_files = {'composer.json', 'composer.lock', 'artisan', '.env.example'}

b_count = 0
with zipfile.ZipFile(backend_update_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for item in os.listdir(backend_dir):
        full_item = os.path.join(backend_dir, item)
        if os.path.isdir(full_item) and item in include_dirs:
            for root, dirs, files in os.walk(full_item):
                for file in files:
                    if file == '.DS_Store' or file.endswith('.log'):
                        continue
                    file_path = os.path.join(root, file)
                    rel_path = os.path.relpath(file_path, backend_dir)
                    zf.write(file_path, rel_path)
                    b_count += 1
        elif os.path.isfile(full_item) and item in include_files:
            zf.write(full_item, item)
            b_count += 1

b_size_kb = os.path.getsize(backend_update_path) / 1024
print(f"[SUCCESS] Packaged {b_count} files into backend_update.zip ({b_size_kb:.2f} KB)", flush=True)

print("\n--- 3. Verifying Created Archives ---", flush=True)
for f, path in [("frontend.zip", frontend_zip_path), ("mirfashion_frontend_cpanel.zip", frontend_cpanel_zip_path), ("backend_update.zip", backend_update_path)]:
    zf = zipfile.ZipFile(path)
    bad = zf.testzip()
    if bad is None:
        print(f"[VERIFIED OK] {f}: {len(zf.namelist())} files, valid ZIP", flush=True)
    else:
        print(f"[CORRUPT] {f}: Bad file {bad}", flush=True)
