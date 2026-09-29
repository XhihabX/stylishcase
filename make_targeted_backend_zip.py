import os
import zipfile
import shutil

base_dir = r"C:\Users\acer\MY PROJECTS\Mirfashion"
backend_dir = os.path.join(base_dir, "backend")

update_zip_path = os.path.join(base_dir, "backend_update.zip")
full_zip_path = os.path.join(base_dir, "backend.zip")

print("--- Creating Fast Backend Update Zip (Code Only, No Vendor) ---")

include_dirs = {'app', 'routes', 'database', 'config', 'bootstrap', 'public', 'resources'}
include_files = {'composer.json', 'composer.lock', 'artisan', '.env.example'}

with zipfile.ZipFile(update_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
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
        elif os.path.isfile(full_item) and item in include_files:
            zf.write(full_item, item)

u_size = os.path.getsize(update_zip_path) / 1024
print(f"[SUCCESS] Created backend_update.zip ({u_size:.2f} KB)")
