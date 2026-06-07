"""Rewrite remaining local asset paths in SQLite denormalized block tables."""
import os
import re
import sqlite3
from pathlib import Path

# load .env
env_path = Path('.env')
if env_path.exists():
    for line in env_path.read_text(encoding='utf-8').splitlines():
        if not line or line.startswith('#') or '=' not in line:
            continue
        k, _, v = line.partition('=')
        os.environ.setdefault(k.strip(), v.strip().strip('"\''))

bucket = os.environ.get('S3_BUCKET', '').strip()
region = os.environ.get('S3_REGION', '').strip()
configured = os.environ.get('S3_PUBLIC_BASE_URL', '').strip().rstrip('/')
base = configured or (f'https://{bucket}.s3.{region}.amazonaws.com' if bucket and region else '')
if not base:
    raise SystemExit('S3 not configured in .env')

def normalize_quotes(s):
    return (
        s.replace('\u201c', '"').replace('\u201d', '"')
        .replace('\u2018', "'").replace('\u2019', "'")
    )

def rewrite_text(s):
    if not s or not isinstance(s, str):
        return s
    out = normalize_quotes(s)
    if base in out:
        return out
    out = re.sub(r'(["\'(])\/legacy\/', rf'\1{base}/legacy/', out)
    out = re.sub(r'(["\'(])\/figma-images\/', rf'\1{base}/static/figma-images/', out)
    out = re.sub(r'(["\'(])\/api\/legacy-files\/([^"\'()>\s]+)', lambda m: f'{m.group(1)}{base}/legacy/{m.group(2)}', out)
    out = re.sub(r'(["\'(])\/api\/media\/file\/([^"\'()>\s]+)', lambda m: f'{m.group(1)}{base}/media/{m.group(2)}', out)
    if out.startswith('/legacy/'):
        out = f'{base}{out}'
    if out.startswith('/figma-images/'):
        out = f'{base}/static/figma-images/{out[len("/figma-images/"):]}'
    return out

c = sqlite3.connect('payload.db')
# Never rewrite blog_posts.content — Lexical JSON; use runtime rewriteCmsAssetPathsInHtml instead.
tables_cols = [
    ('pages_blocks_html_embed', 'html'),
    ('home_page_blocks_html_embed', 'html'),
    ('pages_blocks_hero', 'background_video'),
    ('pages_blocks_hero', 'background_image_url'),
]
updated = 0
for table, col in tables_cols:
    cols = {r[1] for r in c.execute(f'pragma table_info({table})')}
    if col not in cols:
        continue
    rows = c.execute(f'select rowid, {col} from {table} where {col} is not null').fetchall()
    for rowid, val in rows:
        new = rewrite_text(val)
        if new != val:
            c.execute(f'update {table} set {col}=? where rowid=?', (new, rowid))
            updated += 1
c.commit()
print('updated rows:', updated)
