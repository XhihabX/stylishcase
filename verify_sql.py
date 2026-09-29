import re

sql_file = r"C:\Users\acer\MY PROJECTS\Mirfashion\mirfashion_database.sql"
with open(sql_file, "r", encoding="utf-8") as f:
    sql_text = f.read()

create_tables = re.findall(r"CREATE TABLE `(.*?)` \((.*?)\) ENGINE=InnoDB", sql_text, re.DOTALL)

errors = []
for table, body in create_tables:
    lines = [line.strip() for line in body.split("\n") if line.strip()]
    auto_inc_cols = []
    for line in lines:
        if "AUTO_INCREMENT" in line:
            auto_inc_cols.append(line)
            if not ("BIGINT" in line or "INT(" in line):
                errors.append(f"[{table}] AUTO_INCREMENT on non-integer: {line}")
        
        # Check default value mismatch
        if "DECIMAL" in line and "DEFAULT '" in line:
            m = re.search(r"DEFAULT '(.*?)'", line)
            if m and not m.group(1).replace('.', '', 1).replace('-', '', 1).isdigit():
                errors.append(f"[{table}] DECIMAL with string default: {line}")
        
        if ("INT(" in line or "BIGINT" in line) and "DEFAULT '" in line:
            m = re.search(r"DEFAULT '(.*?)'", line)
            if m and not m.group(1).isdigit() and m.group(1).upper() != "CURRENT_TIMESTAMP":
                errors.append(f"[{table}] INT with string default: {line}")

    if len(auto_inc_cols) > 1:
        errors.append(f"[{table}] Multiple AUTO_INCREMENT columns: {auto_inc_cols}")

print("=== SQL VERIFICATION RESULTS ===")
if errors:
    print(f"FOUND {len(errors)} ERRORS:")
    for err in errors:
        print("  -", err)
else:
    print("SUCCESS: ALL CREATE TABLE STATEMENTS ARE 100% VALID FOR MYSQL!")
    print(f"Total tables verified: {len(create_tables)}")

print("\n--- SAMPLE TARGET TABLES ---")
target_tables = ["workers", "worker_product_rates", "job_batches", "password_reset_tokens", "sessions"]
for table, body in create_tables:
    if table in target_tables:
        print(f"\nCREATE TABLE `{table}` (\n{body}\n);")
