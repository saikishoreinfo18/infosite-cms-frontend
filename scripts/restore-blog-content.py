"""Restore blog_posts.content from a known-good backup (fixes corrupted Lexical JSON)."""
import json
import sqlite3
import sys

BACKUP = sys.argv[1] if len(sys.argv) > 1 else 'payload-prod-sync-2026-05-02.db'
TARGET = 'payload.db'

src = sqlite3.connect(BACKUP)
dst = sqlite3.connect(TARGET)

rows = src.execute('select id, slug, content from blog_posts').fetchall()
restored = skipped = 0
for post_id, slug, content in rows:
    if not content:
        continue
    try:
        json.loads(content)
    except json.JSONDecodeError:
        print(f'skip backup id={post_id} slug={slug} (invalid in backup)')
        skipped += 1
        continue
    dst.execute('update blog_posts set content=? where id=?', (content, post_id))
    restored += 1

dst.commit()
print(f'restored {restored} posts from {BACKUP}, skipped {skipped}')

bad = 0
for _, val in dst.execute('select rowid, content from blog_posts where content is not null'):
    try:
        json.loads(val)
    except json.JSONDecodeError:
        bad += 1
print(f'remaining invalid in {TARGET}: {bad}')
