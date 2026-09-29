import os
import zipfile

print("=" * 55)
print("=== MIRFASHION 1-CLICK CODEBASE SYNC PACKAGER ===")
print("=" * 55)

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
ZIP_FILENAME = os.path.join(ROOT_DIR, "mirfashion_codebase.zip")

EXCLUDE_DIR_NAMES = {
    "node_modules",
    ".next",
    "out",
    "vendor",
    ".git",
    "brain",
    ".system_generated",
    "logs",
    "framework",
}

EXCLUDE_FILES = {
    "mirfashion_codebase.zip",
    "mirfashion_frontend_cpanel.zip",
    "mirfashion_backend_cpanel.zip",
    "frontend.zip",
    "backend.zip",
    "mirfashion_database.sql",
}

def should_skip_dir(dir_name):
    return dir_name in EXCLUDE_DIR_NAMES

def should_skip_file(file_name):
    return file_name in EXCLUDE_FILES or file_name.endswith(".zip") or file_name.endswith(".log")

print("1. Packaging clean codebase source files...")
file_count = 0

with zipfile.ZipFile(ZIP_FILENAME, 'w', zipfile.ZIP_DEFLATED) as zip_out:
    for root, dirs, files in os.walk(ROOT_DIR):
        # Prevent os.walk from descending into excluded directories
        dirs[:] = [d for d in dirs if not should_skip_dir(d)]
        
        for file in files:
            if should_skip_file(file):
                continue
            file_path = os.path.join(root, file)
            rel_path = os.path.relpath(file_path, ROOT_DIR)
            zip_out.write(file_path, rel_path)
            file_count += 1

zip_size_mb = os.path.getsize(ZIP_FILENAME) / (1024 * 1024)

print(f"\n[SUCCESS] Codebase packaged successfully!")
print(f"   -> File: {ZIP_FILENAME}")
print(f"   -> Size: {zip_size_mb:.2f} MB ({file_count} source files)")
print("\nInstructions:")
print("1. Copy 'mirfashion_codebase.zip' to your other computer (via Google Drive, USB, or email).")
print("2. Run 'python sync_load.py' on the other computer to extract and install!")
print("=" * 55)
