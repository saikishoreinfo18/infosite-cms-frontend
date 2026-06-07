import json
import sqlite3

c = sqlite3.connect('payload.db')
tables = [
    ('blog_posts', 'content'),
    ('case_studies', 'content'),
    ('whitepapers', 'content'),
    ('pages', None),
]

def check_json(label, raw):
    if not raw or not isinstance(raw, str):
        return
    s = raw.strip()
    if not s.startswith('{'):
        return
    try:
        json.loads(s)
    except json.JSONDecodeError as e:
        print(f'BAD {label}: {e}')
        pos = e.pos if hasattr(e, 'pos') else getattr(e, 'colno', 0)
        start = max(0, pos - 80)
        end = min(len(s), pos + 80)
        snippet = s[start:end]
        print('  snippet:', repr(snippet))

for table, col in tables:
    if col:
        for rowid, val in c.execute(f'select rowid, {col} from {table} where {col} is not null'):
            check_json(f'{table} rowid={rowid}', val)
    else:
        for rowid, layout in c.execute('select rowid, layout from pages where layout is not null'):
            check_json(f'pages.layout rowid={rowid}', layout)

# globals home
for rowid, val in c.execute('select rowid, layout from home_page'):
    check_json(f'home_page.layout rowid={rowid}', val)
