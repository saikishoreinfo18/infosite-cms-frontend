"""Audit payload.db for local (non-S3) image paths."""
import sqlite3

c = sqlite3.connect('payload.db')
S3 = 'infoservices-website-cms-prod-media'

def is_true_local(val):
    if not val:
        return False
    s = str(val)
    if S3 in s or 'amazonaws.com' in s:
        return False
    return any(x in s for x in ('/legacy/', '/figma-images/', '/api/media/', '/api/legacy-files/'))

print('=== Media ===')
print('api:', c.execute("select count(1) from media where url like '/api/media/%'").fetchone()[0])
print('s3:', c.execute("select count(1) from media where url like 'https://%'").fetchone()[0])

print('\n=== True local refs (excluding S3 URLs) ===')
checks = [
    ('pages_blocks_html_embed', 'html'),
    ('home_page_blocks_html_embed', 'html'),
    ('blog_posts', 'content'),
    ('pages_blocks_hero', 'background_video'),
]
for table, col in checks:
    rows = c.execute(f'select {col} from {table}').fetchall()
    local = sum(1 for (v,) in rows if is_true_local(v))
    print(f'{table}.{col}: {local} rows with true local paths')

print('\n=== Sample home embed local src ===')
for (h,) in c.execute('select html from home_page_blocks_html_embed'):
    if is_true_local(h):
        for needle in ('src="/legacy/', 'src="/figma-images/', 'src="/api/'):
            i = h.find(needle)
            if i >= 0:
                print(h[i:i+100].replace('\n', ' '))
