import os
import zipfile
import shutil

base_dir = "/Users/macbookairm1/Downloads/Mirfashion"
frontend_out = os.path.join(base_dir, "frontend", "out")
backend_dir = os.path.join(base_dir, "backend")

# Target zip paths
frontend_zip_path = os.path.join(base_dir, "frontend.zip")
frontend_cpanel_zip_path = os.path.join(base_dir, "mirfashion_frontend_cpanel.zip")

backend_zip_path = os.path.join(base_dir, "backend.zip")
backend_cpanel_zip_path = os.path.join(base_dir, "mirfashion_backend_cpanel.zip")

print("--- Starting cPanel Deployment Zip Packaging ---")


# 1. Zip Frontend (frontend/out)
if os.path.exists(frontend_out):
    print(f"Packaging Frontend static export from: {frontend_out}")
    with zipfile.ZipFile(frontend_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(frontend_out):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, frontend_out)
                zf.write(full_path, rel_path)
    
    shutil.copyfile(frontend_zip_path, frontend_cpanel_zip_path)
    f_size_mb = os.path.getsize(frontend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Frontend Zip Created Successfully:")
    print(f"   -> {frontend_zip_path} ({f_size_mb:.2f} MB)")
    print(f"   -> {frontend_cpanel_zip_path} ({f_size_mb:.2f} MB)")
else:
    print("[ERROR] frontend/out directory does not exist!")

# 2. Zip Backend (backend/)
if os.path.exists(backend_dir):
    print(f"\nPackaging Backend codebase from: {backend_dir}")
    skip_dirs = {'.git', 'node_modules', '.idea', '.vscode'}
    skip_files = {'.DS_Store'}

    with zipfile.ZipFile(backend_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(backend_dir):
            # Prune skipped directories
            dirs[:] = [d for d in dirs if d not in skip_dirs]
            
            for file in files:
                if file in skip_files:
                    continue
                
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, backend_dir)

                # Skip heavy log and cache files inside storage
                if rel_path.startswith("storage" + os.sep + "logs" + os.sep) and file.endswith(".log"):
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "cache" + os.sep) and file != ".gitignore":
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "sessions" + os.sep) and file != ".gitignore":
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "views" + os.sep) and file != ".gitignore":
                    continue

                zf.write(full_path, rel_path)

    shutil.copyfile(backend_zip_path, backend_cpanel_zip_path)
    b_size_mb = os.path.getsize(backend_zip_path) / (1024 * 1024)
    print(f"[SUCCESS] Backend Zip Created Successfully:")
    print(f"   -> {backend_zip_path} ({b_size_mb:.2f} MB)")
    print(f"   -> {backend_cpanel_zip_path} ({b_size_mb:.2f} MB)")
else:
    print("[ERROR] backend directory does not exist!")

print("\n--- All Deployment Zips Ready for cPanel Upload! ---")
