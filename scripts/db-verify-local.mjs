/**
 * Summarize local SQLite payload.db before pushing to prod (sync-content).
 * Usage: pnpm run db:verify
 */
import { existsSync, readFileSync } from 'node:fs'
import { statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createClient } from '@libsql/client'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function loadDotEnv() {
  const p = join(root, '.env')
  if (!existsSync(p)) return {}
  const out = {}
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue
    const i = line.indexOf('=')
    if (i <= 0) continue
    const key = line.slice(0, i).trim()
    let val = line.slice(i + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1)
    out[key] = val
  }
  return out
}

function sqlitePath() {
  const env = { ...loadDotEnv(), ...process.env }
  const url = String(env.DATABASE_URL || 'file:./payload.db').trim()
  if (!url.startsWith('file:')) {
    console.error('[db:verify] Only SQLite file: URLs are supported for this check.')
    process.exit(1)
  }
  const raw = url.slice('file:'.length).replace(/^\.\//, '')
  return raw.startsWith('/') ? raw : join(root, raw)
}

function q(db, sql) {
  return execFileSync('sqlite3', [db, sql], { encoding: 'utf8' }).trim()
}

const dbPath = sqlitePath()
if (!existsSync(dbPath)) {
  console.error('[db:verify] Missing database file:', dbPath)
  process.exit(1)
}

const st = statSync(dbPath)
console.log('[db:verify] Database:', dbPath)
console.log('[db:verify] Size (bytes):', st.size)
console.log('[db:verify] Modified (local):', st.mtime.toISOString())

const tables = [
  ['pages', 'SELECT COUNT(*) FROM pages'],
  ['blog_posts', 'SELECT COUNT(*) FROM blog_posts'],
  ['case_studies', 'SELECT COUNT(*) FROM case_studies'],
  ['services', 'SELECT COUNT(*) FROM services'],
  ['navigation_items', 'SELECT COUNT(*) FROM navigation_items'],
  ['media', 'SELECT COUNT(*) FROM media'],
]

for (const [name, sql] of tables) {
  try {
    const n = q(dbPath, sql)
    console.log(`[db:verify] ${name}:`, n)
  } catch {
    console.log(`[db:verify] ${name}: (skip — table missing?)`)
  }
}

try {
  const env = { ...loadDotEnv(), ...process.env }
  const dbUrl = String(env.DATABASE_URL || `file:${dbPath}`).trim()
  const client = createClient({ url: dbUrl.startsWith('file:') ? dbUrl : `file:${dbPath}` })
  const info = await client.execute('PRAGMA table_info(media)')
  const hasPrefix = info.rows.some((row) => row.name === 'prefix')
  client.close()
  if (hasPrefix) {
    console.log('[db:verify] media.prefix: present')
  } else {
    console.error('[db:verify] media.prefix: MISSING — run pnpm run db:migrate-s3-prefix before deploy/build')
    process.exit(1)
  }
} catch {
  console.log('[db:verify] media.prefix: (skip — media table missing?)')
}

const snap = join(root, 'db', 'payload-snapshot.sql')
if (existsSync(snap)) {
  const ss = statSync(snap)
  console.log('[db:verify] Committed snapshot:', snap)
  console.log('[db:verify] Snapshot modified:', ss.mtime.toISOString())
  if (ss.mtime < st.mtime) {
    console.log('[db:verify] Note: payload.db is newer than db/payload-snapshot.sql — run pnpm run db:dump before git commit if you want git to match disk.')
  }
}

console.log('[db:verify] OK — review counts, then run sync-content push when ready.')
