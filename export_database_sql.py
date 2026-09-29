import sqlite3
import os
import re

base_dir = "/Users/macbookairm1/Downloads/Mirfashion"
sqlite_path = os.path.join(base_dir, "backend", "database", "database.sqlite")
sql_out_path = os.path.join(base_dir, "mirfashion_database.sql")

def generate_mysql_dump():
    print(f"Reading SQLite database from: {sqlite_path}")
    if not os.path.exists(sqlite_path):
        print("ERROR: SQLite database file not found!")
        return False

    conn = sqlite3.connect(sqlite_path)
    cursor = conn.cursor()

    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';")
    tables = [row[0] for row in cursor.fetchall()]

    sql_statements = []
    sql_statements.append("-- Mirfashion Universal Commerce Database Export for MySQL / phpMyAdmin\n")
    sql_statements.append("SET FOREIGN_KEY_CHECKS = 0;\n")
    sql_statements.append("SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';\n")
    sql_statements.append("SET time_zone = '+00:00';\n\n")

    # Tables with string primary keys (MUST NOT HAVE AUTO_INCREMENT)
    string_pk_tables = {
        "job_batches": "id",
        "sessions": "id",
        "cache": "key",
        "cache_locks": "key",
        "password_reset_tokens": "email"
    }

    # Custom column type overrides per table and column name
    column_type_overrides = {
        "job_batches": {
            "id": "VARCHAR(255)",
            "name": "VARCHAR(255)",
            "total_jobs": "INT(11)",
            "pending_jobs": "INT(11)",
            "failed_jobs": "INT(11)",
            "failed_job_ids": "LONGTEXT",
            "options": "MEDIUMTEXT",
            "cancelled_at": "INT(11)",
            "created_at": "INT(11)",
            "finished_at": "INT(11)"
        },
        "sessions": {
            "id": "VARCHAR(255)",
            "user_id": "BIGINT(20) UNSIGNED",
            "ip_address": "VARCHAR(45)",
            "user_agent": "TEXT",
            "payload": "LONGTEXT",
            "last_activity": "INT(11)"
        },
        "password_reset_tokens": {
            "email": "VARCHAR(255)",
            "token": "VARCHAR(255)",
            "created_at": "TIMESTAMP"
        },
        "failed_jobs": {
            "id": "BIGINT(20) UNSIGNED",
            "uuid": "VARCHAR(255)",
            "connection": "TEXT",
            "queue": "TEXT",
            "payload": "LONGTEXT",
            "exception": "LONGTEXT",
            "failed_at": "TIMESTAMP"
        },
        "worker_product_rates": {
            "effective_from": "TIMESTAMP"
        }
    }

    timestamp_col_names = {
        "created_at", "updated_at", "deleted_at", "failed_at", "shipped_at",
        "delivered_at", "paid_at", "booked_at", "last_synced_at", "last_login_at",
        "locked_until", "email_verified_at", "requested_at", "attempted_at",
        "resolved_at", "started_at", "completed_at", "assigned_at", "unassigned_at",
        "effective_from", "remittance_date"
    }

    date_col_names = {
        "joined_at", "start_date", "end_date", "entry_date", "date",
        "period_start", "period_end"
    }

    for table in sorted(tables):
        if table in ('migrations', 'sqlite_sequence'):
            continue

        sql_statements.append(f"-- --------------------------------------------------------\n")
        sql_statements.append(f"-- Table structure for `{table}`\n")
        sql_statements.append(f"-- --------------------------------------------------------\n")
        sql_statements.append(f"DROP TABLE IF EXISTS `{table}`;\n")

        cursor.execute(f"PRAGMA table_info(`{table}`);")
        cols = cursor.fetchall()
        
        # Sort cols by PK index if primary key exists to maintain primary key order
        pk_cols_info = [c for c in cols if c[5] >= 1]
        pk_cols_info.sort(key=lambda x: x[5])
        pk_cols = [c[1] for c in pk_cols_info]
        pk_count = len(pk_cols)

        col_defs = []

        for col in cols:
            cid, name, col_type, notnull, dflt_value, pk = col
            col_type_upper = (col_type or "").upper()
            name_lower = name.lower()

            # Check explicit table/col override
            if table in column_type_overrides and name_lower in column_type_overrides[table]:
                mysql_type = column_type_overrides[table][name_lower]
            # String PK tables override
            elif table in string_pk_tables and name_lower == string_pk_tables[table]:
                mysql_type = "VARCHAR(255)"
            # Pivot table foreign keys
            elif table in ("model_has_permissions", "model_has_roles", "role_has_permissions") and name_lower.endswith("_id"):
                mysql_type = "BIGINT(20) UNSIGNED"
            # Timestamp column names
            elif name_lower in timestamp_col_names:
                mysql_type = "TIMESTAMP"
            # Date column names
            elif name_lower in date_col_names:
                mysql_type = "DATE"
            # SQLite declared types mapping
            elif "VARCHAR" in col_type_upper or "CHAR" in col_type_upper:
                mysql_type = "VARCHAR(255)"
            elif "TEXT" in col_type_upper:
                mysql_type = "TEXT"
            elif "NUMERIC" in col_type_upper or "DECIMAL" in col_type_upper or "FLOAT" in col_type_upper or "DOUBLE" in col_type_upper:
                mysql_type = "DECIMAL(12,2)"
            elif "TINYINT" in col_type_upper or "BOOL" in col_type_upper:
                mysql_type = "TINYINT(1)"
            elif "DATETIME" in col_type_upper or "TIMESTAMP" in col_type_upper:
                mysql_type = "TIMESTAMP"
            elif "DATE" in col_type_upper:
                if dflt_value is not None and ":" in str(dflt_value):
                    mysql_type = "TIMESTAMP"
                else:
                    mysql_type = "DATE"
            elif "INT" in col_type_upper:
                if name_lower == "id" and pk and pk_count == 1 and table not in string_pk_tables:
                    mysql_type = "BIGINT(20) UNSIGNED"
                elif name_lower.endswith("_id") or name_lower in ("created_by", "approved_by", "received_by", "recorded_by", "changed_by", "placed_by", "opened_by", "paid_by"):
                    mysql_type = "BIGINT(20) UNSIGNED"
                else:
                    mysql_type = "INT(11)"
            else:
                mysql_type = "VARCHAR(255)"

            col_str = f"  `{name}` {mysql_type}"

            # Strict AUTO_INCREMENT logic:
            # ONLY apply AUTO_INCREMENT if:
            # 1. Column is named "id"
            # 2. Single column primary key (pk_count == 1)
            # 3. Table is NOT in string_pk_tables
            # 4. Column type is integer/BIGINT
            is_auto_increment = (
                pk and 
                pk_count == 1 and 
                name_lower == "id" and 
                table not in string_pk_tables and 
                ("BIGINT" in mysql_type or "INT" in mysql_type)
            )

            if is_auto_increment:
                col_str += " AUTO_INCREMENT"

            # NULL / NOT NULL & DEFAULT clause formatting
            if notnull or is_auto_increment:
                col_str += " NOT NULL"
                if dflt_value is not None and not is_auto_increment:
                    dflt_str = str(dflt_value).strip("'\"")
                    if dflt_str.upper() in ("CURRENT_TIMESTAMP", "CURRENT_TIMESTAMP()"):
                        col_str += " DEFAULT CURRENT_TIMESTAMP"
                    elif mysql_type in ("TINYINT(1)", "INT(11)", "BIGINT(20) UNSIGNED") and dflt_str.replace('.', '', 1).isdigit():
                        col_str += f" DEFAULT {dflt_str}"
                    elif "DECIMAL" in mysql_type and dflt_str.replace('.', '', 1).replace('-', '', 1).isdigit():
                        col_str += f" DEFAULT {dflt_str}"
                    elif mysql_type == "DATE":
                        col_str += f" DEFAULT '{dflt_str[:10]}'"
                    elif mysql_type == "TIMESTAMP":
                        col_str += f" DEFAULT '{dflt_str}'"
                    else:
                        escaped_dflt = dflt_str.replace("'", "''")
                        col_str += f" DEFAULT '{escaped_dflt}'"
            else:
                if dflt_value is not None:
                    dflt_str = str(dflt_value).strip("'\"")
                    if dflt_str.upper() in ("NULL", "NONE"):
                        col_str += " DEFAULT NULL"
                    elif dflt_str.upper() in ("CURRENT_TIMESTAMP", "CURRENT_TIMESTAMP()"):
                        col_str += " DEFAULT CURRENT_TIMESTAMP"
                    elif mysql_type in ("TINYINT(1)", "INT(11)", "BIGINT(20) UNSIGNED") and dflt_str.replace('.', '', 1).isdigit():
                        col_str += f" DEFAULT {dflt_str}"
                    elif "DECIMAL" in mysql_type and dflt_str.replace('.', '', 1).replace('-', '', 1).isdigit():
                        col_str += f" DEFAULT {dflt_str}"
                    elif mysql_type == "DATE":
                        col_str += f" DEFAULT '{dflt_str[:10]}'"
                    elif mysql_type == "TIMESTAMP":
                        col_str += f" DEFAULT '{dflt_str}'"
                    else:
                        escaped_dflt = dflt_str.replace("'", "''")
                        col_str += f" DEFAULT '{escaped_dflt}'"
                else:
                    if mysql_type == "TIMESTAMP":
                        col_str += " NULL DEFAULT NULL"
                    else:
                        col_str += " DEFAULT NULL"

            col_defs.append(col_str)

        if pk_cols:
            pk_joined = ", ".join([f"`{k}`" for k in pk_cols])
            col_defs.append(f"  PRIMARY KEY ({pk_joined})")

        sql_statements.append(f"CREATE TABLE `{table}` (\n" + ",\n".join(col_defs) + "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n\n")

        # Dump data
        cursor.execute(f"SELECT * FROM `{table}`;")
        rows = cursor.fetchall()
        if rows:
            cursor.execute(f"PRAGMA table_info(`{table}`);")
            col_names = [c[1] for c in cursor.fetchall()]
            cols_joined = ", ".join([f"`{c}`" for c in col_names])

            sql_statements.append(f"-- Dumping data for table `{table}`\n")
            values_list = []
            for row in rows:
                val_strs = []
                for val in row:
                    if val is None:
                        val_strs.append("NULL")
                    elif isinstance(val, (int, float)):
                        val_strs.append(str(val))
                    else:
                        escaped = str(val).replace("\\", "\\\\").replace("'", "''").replace("\x00", "").replace("\n", "\\n").replace("\r", "\\r")
                        val_strs.append(f"'{escaped}'")
                values_list.append("(" + ", ".join(val_strs) + ")")
            
            for i in range(0, len(values_list), 50):
                chunk = values_list[i:i+50]
                sql_statements.append(f"INSERT INTO `{table}` ({cols_joined}) VALUES\n" + ",\n".join(chunk) + ";\n")
            sql_statements.append("\n")

    sql_statements.append("SET FOREIGN_KEY_CHECKS = 1;\n")

    with open(sql_out_path, "w", encoding="utf-8") as f:
        f.writelines(sql_statements)

    f_size_kb = os.path.getsize(sql_out_path) / 1024
    print(f"[SUCCESS] mirfashion_database.sql generated: {sql_out_path} ({f_size_kb:.2f} KB)")
    return True

if __name__ == "__main__":
    generate_mysql_dump()
