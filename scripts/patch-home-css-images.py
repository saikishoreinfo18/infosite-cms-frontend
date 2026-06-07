"""Replace CSS background-image placeholders with <img> tags + S3 URLs in CMS HTML embeds."""
import os
import re
import sqlite3
from pathlib import Path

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

def s3_legacy(path):
    return f'{base}/legacy/{path.lstrip("/legacy/")}'

REPLACEMENTS = [
    (
        '<div class="impact-img impact-img-main border-0"></div>',
        f'<div class="impact-img impact-img-main border-0"><img src="{s3_legacy("/legacy/images/figma-home/impact-card-main.jpg")}" alt="Case study feature" class="impact-img-photo" loading="lazy" decoding="async" /></div>',
    ),
    (
        '<div class="impact-img impact-img-small impact-img-small-1"></div>',
        f'<div class="impact-img impact-img-small impact-img-small-1"><img src="{s3_legacy("/legacy/images/figma-home/impact-card-small-1.jpg")}" alt="" class="impact-img-photo" loading="lazy" decoding="async" /></div>',
    ),
    (
        '<div class="impact-img impact-img-small impact-img-small-2"></div>',
        f'<div class="impact-img impact-img-small impact-img-small-2"><img src="{s3_legacy("/legacy/images/figma-home/impact-card-small-2.jpg")}" alt="" class="impact-img-photo" loading="lazy" decoding="async" /></div>',
    ),
]

STRIP_IMG = (
    f'<img src="{s3_legacy("/legacy/images/bg-gradient.svg")}" alt="" class="figma-search-strip-bg" aria-hidden="true" loading="lazy" decoding="async" />'
)

TABLES = ['home_page_blocks_html_embed', 'pages_blocks_html_embed']

c = sqlite3.connect('payload.db')
updated = 0
for table in TABLES:
    for rowid, html in c.execute(f'select rowid, html from {table}'):
        if not html:
            continue
        new = html
        for old, rep in REPLACEMENTS:
            new = new.replace(old, rep)
        if 'figma-search-strip' in new and 'figma-search-strip-bg' not in new:
            new = re.sub(
                r'(<section class="figma-search-strip[^"]*"[^>]*>)',
                r'\1\n    ' + STRIP_IMG,
                new,
                count=1,
            )
        if new != html:
            c.execute(f'update {table} set html=? where rowid=?', (new, rowid))
            updated += 1
c.commit()
print('updated', updated, 'html embed rows')
