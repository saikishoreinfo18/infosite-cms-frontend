/**
 * Add `media.prefix` column required by @payloadcms/storage-s3 when upgrading
 * an existing SQLite DB. Safe to run repeatedly (no-op if column exists).
 *
 * Usage: pnpm run db:migrate-s3-prefix
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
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
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    out[key] = val
  }
  return out
}

function sqlitePath() {
  const env = { ...loadDotEnv(), ...process.env }
  const useSQLite = (env.PAYLOAD_DATABASE || 'sqlite') === 'sqlite'
  if (!useSQLite) {
    console.log('[db:migrate-s3-prefix] PAYLOAD_DATABASE is not sqlite — skipping.')
    process.exit(0)
  }
  const url = String(env.DATABASE_URL || 'file:./payload.db').trim()
  if (!url.startsWith('file:')) {
    console.log('[db:migrate-s3-prefix] DATABASE_URL is not a file: URL — skipping.')
    process.exit(0)
  }
  const raw = url.slice('file:'.length).replace(/^\.\//, '')
  const path = raw.startsWith('/') ? raw : join(root, raw)
  return { path, url: url.startsWith('file:') ? url : `file:${path}` }
}

const { path: dbPath, url: dbUrl } = sqlitePath()
if (!existsSync(dbPath)) {
  console.log('[db:migrate-s3-prefix] Missing SQLite database file — skipping:', dbPath)
  process.exit(0)
}

const client = createClient({ url: dbUrl })
const info = await client.execute('PRAGMA table_info(media)')
const hasPrefix = info.rows.some((row) => row.name === 'prefix')

if (hasPrefix) {
  console.log('[db:migrate-s3-prefix] media.prefix already present — nothing to do.')
  client.close()
  process.exit(0)
}

console.log('[db:migrate-s3-prefix] Adding media.prefix column to', dbPath)
await client.execute("ALTER TABLE media ADD COLUMN prefix text DEFAULT 'media'")
await client.execute("UPDATE media SET prefix = 'media' WHERE prefix IS NULL")
const count = await client.execute('SELECT COUNT(*) AS n FROM media')
console.log('[db:migrate-s3-prefix] Done. media rows:', count.rows[0]?.n)
client.close()
