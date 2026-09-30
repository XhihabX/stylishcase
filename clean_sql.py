import re

def clean_sql():
    with open('mirfashion_schema_fresh.sql', 'r') as f:
        content = f.read()
    
    # Strip SQLite quotes
    content = content.replace('"', '`')
    
    # SQLite primary key to MariaDB
    content = content.replace('integer primary key autoincrement', 'bigint unsigned primary key AUTO_INCREMENT')
    content = content.replace('autoincrement', 'AUTO_INCREMENT')
    content = content.replace('AUTOINCREMENT', 'AUTO_INCREMENT')
    
    # SQLite types to MariaDB types
    content = content.replace(' varchar ', ' varchar(255) ')
    content = content.replace(' varchar,', ' varchar(255),')
    content = content.replace(' varchar)', ' varchar(255))')
    
    content = content.replace(' datetime ', ' timestamp ')
    content = content.replace(' datetime,', ' timestamp,')
    content = content.replace(' datetime)', ' timestamp)')
    
    content = content.replace(' boolean ', ' tinyint(1) ')
    content = content.replace(' boolean,', ' tinyint(1),')
    content = content.replace(' boolean)', ' tinyint(1))')
    
    # Remove check constraints of format: check ("col" in ('a', 'b'))
    # Regex: space + check + space + ( + anything + in + space + ( + anything + ) + )
    content = re.sub(r'\s+check\s*\([^)]+in\s*\([^)]*\)\)', '', content, flags=re.IGNORECASE)
    
    with open('mirfashion_mysql.sql', 'w') as f:
        f.write("SET FOREIGN_KEY_CHECKS=0;\n\n")
        f.write(content)
        f.write("\nSET FOREIGN_KEY_CHECKS=1;\n")

if __name__ == '__main__':
    clean_sql()
