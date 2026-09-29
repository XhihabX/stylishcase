import os
import zipfile
import shutil
import sys

base_dir = r"C:\Users\acer\MY PROJECTS\Mirfashion"
backend_dir = os.path.join(base_dir, "backend")
backend_zip = os.path.join(base_dir, "backend.zip")
backend_cpanel_zip = os.path.join(base_dir, "mirfashion_backend_cpanel.zip")

print("Building backend.zip...")

if os.path.exists(backend_zip):
    try:
        os.remove(backend_zip)
    except Exception as e:
        print(f"Error removing old zip: {e}")

skip_dirs = {'.git', 'node_modules', '.idea', '.vscode'}
skip_files = {'.DS_Store'}

count = 0
zf = zipfile.ZipFile(backend_zip, 'w', compression=zipfile.ZIP_DEFLATED)
try:
    for root, dirs, files in os.walk(backend_dir):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for file in files:
            if file in skip_files:
                continue
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, backend_dir)

            # Skip dynamic logs and cache files
            if rel_path.startswith("storage" + os.sep + "logs" + os.sep) and file.endswith(".log"):
                continue
            if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "cache" + os.sep) and file != ".gitignore":
                continue
            if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "sessions" + os.sep) and file != ".gitignore":
                continue
            if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "views" + os.sep) and file != ".gitignore":
                continue

            zf.write(full_path, rel_path)
            count += 1
finally:
    zf.close()

print(f"Added {count} files. Zip closed.")

# Verify integrity
test_zf = zipfile.ZipFile(backend_zip, 'r')
bad = test_zf.testzip()
test_zf.close()

if bad is None:
    shutil.copyfile(backend_zip, backend_cpanel_zip)
    size_mb = os.path.getsize(backend_zip) / (1024 * 1024)
    print(f"SUCCESS: backend.zip is 100% VALID! ({size_mb:.2f} MB)")
else:
    print(f"ERROR: Corrupt zip file detected at: {bad}")
    sys.exit(1)
