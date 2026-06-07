/**
 * Summarize local Payload database row counts before deploy.
 * Usage: pnpm run db:verify
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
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

const env = { ...loadDotEnv(), ...process.env }
const useSqlite = String(env.PAYLOAD_DATABASE || 'sqlite').toLowerCase() === 'sqlite'
const dbUrl = String(env.DATABASE_URL || '').trim()

const tables = [
  ['pages', 'SELECT COUNT(*) FROM pages'],
  ['blog_posts', 'SELECT COUNT(*) FROM blog_posts'],
  ['case_studies', 'SELECT COUNT(*) FROM case_studies'],
  ['whitepapers', 'SELECT COUNT(*) FROM whitepapers'],
  ['navigation_items', 'SELECT COUNT(*) FROM navigation_items'],
  ['media', 'SELECT COUNT(*) FROM media'],
  ['users', 'SELECT COUNT(*) FROM users'],
]

async function verifySqlite() {
  const url = dbUrl || 'file:./payload.db'
  if (!url.startsWith('file:')) {
    console.error('[db:verify] SQLite mode requires DATABASE_URL=file:...')
    process.exit(1)
  }
  const raw = url.slice('file:'.length).replace(/^\.\//, '')
  const dbPath = raw.startsWith('/') ? raw : join(root, raw)
  if (!existsSync(dbPath)) {
    console.error('[db:verify] Missing database file:', dbPath)
    process.exit(1)
  }

  const st = statSync(dbPath)
  console.log('[db:verify] Engine: SQLite')
  console.log('[db:verify] Database:', dbPath)
  console.log('[db:verify] Size (bytes):', st.size)
  console.log('[db:verify] Modified (local):', st.mtime.toISOString())

  for (const [name, sql] of tables) {
    try {
      const n = execFileSync('sqlite3', [dbPath, sql], { encoding: 'utf8' }).trim()
      console.log(`[db:verify] ${name}:`, n)
    } catch {
      console.log(`[db:verify] ${name}: (skip — table missing?)`)
    }
  }

  try {
    const client = createClient({ url })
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
      console.log('[db:verify] Note: payload.db is newer than db/payload-snapshot.sql — run pnpm run db:dump before git commit.')
    }
  }
}

function verifyPostgres() {
  if (!dbUrl) {
    console.error('[db:verify] Postgres mode requires DATABASE_URL')
    process.exit(1)
  }

  const psql =
    process.platform === 'win32'
      ? 'C:\\Program Files\\PostgreSQL\\17\\bin\\psql.exe'
      : 'psql'

  console.log('[db:verify] Engine: PostgreSQL')
  console.log('[db:verify] Database URL:', dbUrl.replace(/:([^:@/]+)@/, ':***@'))

  for (const [name, sql] of tables) {
    try {
      const n = execFileSync(psql, [dbUrl, '-tAc', sql], { encoding: 'utf8' }).trim()
      console.log(`[db:verify] ${name}:`, n)
    } catch {
      console.log(`[db:verify] ${name}: (skip — table missing?)`)
    }
  }

  try {
    const hasPrefix = execFileSync(
      psql,
      [dbUrl, '-tAc', `SELECT COUNT(*) FROM information_schema.columns WHERE table_name='media' AND column_name='prefix'`],
      { encoding: 'utf8' },
    ).trim()
    if (hasPrefix === '1') {
      console.log('[db:verify] media.prefix: present')
    } else {
      console.error('[db:verify] media.prefix: MISSING')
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
  }
}

if (useSqlite && (dbUrl.startsWith('file:') || !dbUrl)) {
  await verifySqlite()
} else {
  verifyPostgres()
}

console.log('[db:verify] OK — review counts before deploy.')
