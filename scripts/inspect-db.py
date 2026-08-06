import sqlite3
import json

conn = sqlite3.connect('payload.db')
cursor = conn.cursor()

# Check tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = [t[0] for t in cursor.fetchall()]
print("Tables:", [t for t in tables if 'home' in t or 'global' in t or 'block' in t])

# Check globals or home_page
for table in tables:
    if 'home' in table or 'global' in table:
        try:
            cursor.execute(f"SELECT * FROM {table} LIMIT 5")
            rows = cursor.fetchall()
            print(f"\nTable: {table} ({len(rows)} rows)")
            cols = [description[0] for description in cursor.description]
            print("Columns:", cols)
            for r in rows:
                print(dict(zip(cols, r)))
        except Exception as e:
            print(f"Error reading {table}: {e}")

conn.close()
