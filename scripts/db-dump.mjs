/**
 * Writes a SQL snapshot under ./db/ for version control and prod restores.
 * - SQLite (DATABASE_URL=file:...): uses sqlite3 CLI .dump
 * - Postgres: uses pg_dump (must be on PATH)
 *
 * Usage (from payload-site): pnpm run db:dump
 * Optional: DATABASE_URL, PAYLOAD_DATABASE in env or .env file
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'db')
const outFile = join(outDir, 'payload-snapshot.sql')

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

function mergeEnv() {
  const file = loadDotEnv()
  return {
    PAYLOAD_DATABASE: process.env.PAYLOAD_DATABASE || file.PAYLOAD_DATABASE || 'sqlite',
    DATABASE_URL: process.env.DATABASE_URL || file.DATABASE_URL || '',
  }
}

function sqlitePathFromUrl(url) {
  const u = String(url || '').trim()
  if (!u.startsWith('file:')) return null
  const raw = u.slice('file:'.length).replace(/^\.\//, '')
  if (raw.startsWith('/')) return raw
  return join(root, raw)
}

function dumpSqlite(dbPath) {
  if (!existsSync(dbPath)) {
    console.error('[db:dump] SQLite file not found:', dbPath)
    process.exit(1)
  }
  mkdirSync(outDir, { recursive: true })
  const sql = execFileSync('sqlite3', [dbPath, '.dump'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
  writeFileSync(outFile, `-- kinfo2 Payload snapshot (SQLite)\n-- Generated: ${new Date().toISOString()}\n-- Source: ${dbPath}\n\n${sql}`, 'utf8')
  console.log('[db:dump] Wrote', outFile)
}

function resolvePgDump() {
  if (process.platform === 'win32') {
    const candidates = [
      'C:\\Program Files\\PostgreSQL\\17\\bin\\pg_dump.exe',
      'C:\\Program Files\\PostgreSQL\\16\\bin\\pg_dump.exe',
    ]
    for (const p of candidates) {
      if (existsSync(p)) return p
    }
  }
  return 'pg_dump'
}

function dumpPostgres(url) {
  if (!url) {
    console.error('[db:dump] DATABASE_URL empty for Postgres')
    process.exit(1)
  }
  mkdirSync(outDir, { recursive: true })
  execFileSync(resolvePgDump(), ['--no-owner', '--no-acl', '--clean', '--if-exists', '-f', outFile, url], {
    stdio: 'inherit',
  })
  const header = `-- kinfo2 Payload snapshot (PostgreSQL)\n-- Generated: ${new Date().toISOString()}\n\n`
  const body = readFileSync(outFile, 'utf8')
  writeFileSync(outFile, header + body, 'utf8')
  console.log('[db:dump] Wrote', outFile)
}

const env = mergeEnv()
const useSqlite = String(env.PAYLOAD_DATABASE).toLowerCase() === 'sqlite'
const dbUrl = String(env.DATABASE_URL || '').trim()

if (useSqlite || dbUrl.startsWith('file:')) {
  const path = sqlitePathFromUrl(dbUrl || 'file:./payload.db')
  if (!path) {
    console.error('[db:dump] Could not resolve SQLite path from DATABASE_URL')
    process.exit(1)
  }
  dumpSqlite(path)
} else {
  try {
    dumpPostgres(dbUrl)
  } catch (e) {
    console.error('[db:dump] pg_dump failed. Install PostgreSQL client tools and ensure DATABASE_URL is set.', e?.message || e)
    process.exit(1)
  }
}
