import sqlite3
import re

def convert():
    conn = sqlite3.connect('backend/database/database.sqlite')
    cursor = conn.cursor()
    
    cursor.execute("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    tables = cursor.fetchall()
    
    with open('mirfashion_mysql.sql', 'w') as f:
        f.write("SET FOREIGN_KEY_CHECKS=0;\n\n")
        
        for table_name, sql in tables:
            sql = sql.replace('"', '`')
            
            # Primary Key
            sql = sql.replace('integer primary key autoincrement', 'bigint unsigned primary key AUTO_INCREMENT')
            sql = sql.replace('integer primary key', 'bigint unsigned primary key')
            sql = sql.replace('autoincrement', 'AUTO_INCREMENT')
            sql = sql.replace('AUTOINCREMENT', 'AUTO_INCREMENT')
            
            # ALL ID columns must be bigint unsigned to match Laravel's unsignedBigInteger primary keys
            # This matches `anything_id` integer, `created_by` integer, `model_id` integer, `parent_id` integer
            sql = re.sub(r'(`\w+_id`|`\w+_by`|`model_id`|`parent_id`)\s+integer', r'\1 bigint unsigned', sql)
            
            # Handle edge cases like `user_id` integer that might not have backticks yet if we missed them
            sql = re.sub(r'("\w+_id"|"\w+_by"|"model_id"|"parent_id")\s+integer', r'\1 bigint unsigned', sql)
            
            # Data Types
            sql = sql.replace(' varchar ', ' varchar(255) ')
            sql = sql.replace(' varchar,', ' varchar(255),')
            sql = sql.replace(' varchar)', ' varchar(255))')
            
            sql = sql.replace(' datetime ', ' timestamp ')
            sql = sql.replace(' datetime,', ' timestamp,')
            sql = sql.replace(' datetime)', ' timestamp)')
            
            sql = sql.replace(' boolean ', ' tinyint(1) ')
            sql = sql.replace(' boolean,', ' tinyint(1),')
            sql = sql.replace(' boolean)', ' tinyint(1))')
            
            # Remove Check Constraints completely
            sql = re.sub(r'\s+check\s*\([^)]+in\s*\([^)]*\)\)', '', sql, flags=re.IGNORECASE)
            
            f.write(f"DROP TABLE IF EXISTS `{table_name}`;\n")
            f.write(sql + ";\n\n")
            
            # Extract and write data
            cursor.execute(f"SELECT * FROM `{table_name}`")
            rows = cursor.fetchall()
            if rows:
                for row in rows:
                    values = []
                    for val in row:
                        if val is None:
                            values.append('NULL')
                        elif isinstance(val, (int, float)):
                            values.append(str(val))
                        else:
                            val = str(val).replace("'", "''")
                            val = val.replace('\\', '\\\\')
                            values.append(f"'{val}'")
                    
                    values_str = ", ".join(values)
                    f.write(f"INSERT INTO `{table_name}` VALUES ({values_str});\n")
            
            f.write("\n")
            
        f.write("SET FOREIGN_KEY_CHECKS=1;\n")

if __name__ == '__main__':
    convert()
