import os
import zipfile
import shutil

base_dir = r"C:\Users\acer\MY PROJECTS\Mirfashion"
frontend_out = os.path.join(base_dir, "frontend", "out")
frontend_zip_path = os.path.join(base_dir, "frontend.zip")
frontend_cpanel_zip_path = os.path.join(base_dir, "mirfashion_frontend_cpanel.zip")

print("--- Packaging Frontend Static Export ---")
if os.path.exists(frontend_out):
    with zipfile.ZipFile(frontend_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(frontend_out):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, frontend_out)
                zf.write(full_path, rel_path)
    
    shutil.copyfile(frontend_zip_path, frontend_cpanel_zip_path)
    f_size_mb = os.path.getsize(frontend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Created {frontend_zip_path} ({f_size_mb:.2f} MB)")
    print(f"[SUCCESS] Created {frontend_cpanel_zip_path} ({f_size_mb:.2f} MB)")
else:
    print(f"[ERROR] {frontend_out} does not exist!")
