import sqlite3
import os

db_path = r"backend/database/database.sqlite"
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';")
    tables = [row[0] for row in cursor.fetchall()]
    print("Tables count:", len(tables))
    print("Tables list:", sorted(tables))
else:
    print("DB file not found!")
