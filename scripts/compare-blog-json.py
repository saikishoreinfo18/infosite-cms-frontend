import json
import sqlite3

def count_bad(path):
    c = sqlite3.connect(path)
    bad = ok = 0
    for rowid, val in c.execute('select rowid, content from blog_posts where content is not null'):
        try:
            json.loads(val)
            ok += 1
        except json.JSONDecodeError:
            bad += 1
    return ok, bad

for db in ['payload.db', 'payload-prod-sync-2026-05-02.db', '../db/payload.db']:
    try:
        ok, bad = count_bad(db)
        print(f'{db}: ok={ok} bad={bad}')
    except Exception as e:
        print(f'{db}: {e}')
