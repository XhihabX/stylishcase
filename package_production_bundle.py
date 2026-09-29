import os
import zipfile
import shutil

base_dir = r"C:\Users\acer\MY PROJECTS\Mirfashion"
frontend_out = os.path.join(base_dir, "frontend", "out")
backend_dir = os.path.join(base_dir, "backend")

# Production archive paths
frontend_zip_path = os.path.join(base_dir, "mirfashion_frontend_cpanel.zip")
backend_zip_path = os.path.join(base_dir, "mirfashion_backend_cpanel.zip")

print("==================================================", flush=True)
print("  MIRFASHION CPANEL PRODUCTION PACKAGING SCRIPT", flush=True)
print("==================================================", flush=True)

# 1. Package Frontend static export (for public_html)
if os.path.exists(frontend_out):
    print(f"\n[1/2] Packaging Frontend static export from: {frontend_out}", flush=True)
    with zipfile.ZipFile(frontend_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(frontend_out):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, frontend_out)
                zf.write(full_path, rel_path)
    
    f_size_mb = os.path.getsize(frontend_zip_path) / (1024 * 1024)
    print(f"  [SUCCESS] Frontend Zip Created: {frontend_zip_path} ({f_size_mb:.2f} MB)", flush=True)
else:
    print("  [ERROR] frontend/out directory does not exist! Run 'npm run build' inside frontend/", flush=True)

# 2. Package Backend codebase (for /home/username/mirfashion beside public_html)
if os.path.exists(backend_dir):
    print(f"\n[2/2] Packaging Backend engine from: {backend_dir}", flush=True)
    skip_dirs = {'.git', 'node_modules', '.idea', '.vscode'}
    skip_files = {'.DS_Store'}

    with zipfile.ZipFile(backend_zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(backend_dir):
            dirs[:] = [d for d in dirs if d not in skip_dirs]
            
            for file in files:
                if file in skip_files:
                    continue
                
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, backend_dir)

                # Skip heavy logs and caches
                if rel_path.startswith("storage" + os.sep + "logs" + os.sep) and file.endswith(".log"):
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "cache" + os.sep) and file != ".gitignore":
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "sessions" + os.sep) and file != ".gitignore":
                    continue
                if rel_path.startswith("storage" + os.sep + "framework" + os.sep + "views" + os.sep) and file != ".gitignore":
                    continue

                zf.write(full_path, rel_path)

    b_size_mb = os.path.getsize(backend_zip_path) / (1024 * 1024)
    print(f"  [SUCCESS] Backend Zip Created: {backend_zip_path} ({b_size_mb:.2f} MB)", flush=True)
else:
    print("  [ERROR] backend directory does not exist!", flush=True)

print("\n==================================================", flush=True)
print("  ALL PRODUCTION ARCHIVES PACKAGED SUCCESSFULLY!", flush=True)
print("==================================================", flush=True)
