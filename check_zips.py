import zipfile

for f in ['frontend.zip', 'backend_update.zip', 'backend.zip']:
    try:
        zf = zipfile.ZipFile(f)
        result = zf.testzip()
        if result is None:
            print(f"[VERIFIED OK] {f}: Valid zip archive ({len(zf.namelist())} entries)")
        else:
            print(f"[CORRUPT] {f}: Bad file {result}")
    except Exception as e:
        print(f"[ERROR] {f}: {e}")
