import re

with open('mirfashion_database.sql', 'r', encoding='utf-8') as f:
    sql = f.read()

for table in ['job_batches', 'password_reset_tokens', 'model_has_permissions', 'worker_product_rates', 'sessions']:
    pattern = r"CREATE TABLE `" + table + r"` \([\s\S]*?\);"
    match = re.search(pattern, sql)
    if match:
        print(f"=== {table} ===")
        print(match.group(0))
        print()
    else:
        print(f"Table {table} NOT FOUND in SQL file")
