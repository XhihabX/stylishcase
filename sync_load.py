import os
import zipfile
import subprocess
import sys

print("=" * 55)
print("=== MIRFASHION 1-CLICK CODEBASE UNPACKER & SETUP ===")
print("=" * 55)

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
ZIP_FILENAME = os.path.join(ROOT_DIR, "mirfashion_codebase.zip")

if not os.path.exists(ZIP_FILENAME):
    print(f"[ERROR] '{ZIP_FILENAME}' not found!")
    print("Please copy 'mirfashion_codebase.zip' into this directory first.")
    sys.exit(1)

print("1. Extracting codebase source files...")
with zipfile.ZipFile(ZIP_FILENAME, 'r') as zip_in:
    zip_in.extractall(ROOT_DIR)

print("[OK] Source files extracted successfully.")

# Setup Backend .env if missing
backend_env = os.path.join(ROOT_DIR, "backend", ".env")
backend_env_example = os.path.join(ROOT_DIR, "backend", ".env.example")
if not os.path.exists(backend_env) and os.path.exists(backend_env_example):
    print("2. Creating backend .env file from .env.example...")
    with open(backend_env_example, "r", encoding="utf-8") as f_in:
        content = f_in.read()
    with open(backend_env, "w", encoding="utf-8") as f_out:
        f_out.write(content)
    print("[OK] Created backend/.env")

print("\n" + "=" * 55)
print("=== UNPACKING COMPLETE & READY ===")
print("Next Steps:")
print("1. In 'frontend' directory: run 'npm install'")
print("2. In 'backend' directory: run 'composer install' & 'php artisan key:generate'")
print("3. Start dev servers: 'npm run dev' (frontend) & 'php artisan serve' (backend)")
print("=" * 55)
