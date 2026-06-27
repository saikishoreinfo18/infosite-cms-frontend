/**
 * Restore local Payload DB from git-tracked SQL (no SSH).
 *
 * Usage (from payload-site):
 *   pnpm run db:restore          # latest .sql in CLIENT_DB_DUMPS_DIR (client shared folder)
 *   pnpm run db:restore:snapshot # db/payload-snapshot.sql (git — often stale)
 *   node scripts/db-restore.mjs --file path/to/dump.sql
 *
 * Set CLIENT_DB_DUMPS_DIR in .env (folder received from client with prod dumps).
 *
 * Prod dumps may include OWNER TO lines; those are stripped automatically.
 * Dumps without DROP/CLEAN get a full public schema reset before import.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const snapshotFile = join(root, 'db', 'payload-snapshot.sql')
const DEFAULT_CLIENT_DUMPS_DIR = 'C:\\Users\\Srinivas Reddy\\Downloads\\fwdproddatabasedumps'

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

function resolvePsql() {
  if (process.platform === 'win32') {
    for (const ver of ['17', '16']) {
      const p = `C:\\Program Files\\PostgreSQL\\${ver}\\bin\\psql.exe`
      if (existsSync(p)) return p
    }
  }
  return 'psql'
}

function resolveSqlite3() {
  return 'sqlite3'
}

function parseArgs() {
  const argv = process.argv.slice(2)
  let from = 'prod'
  let file = ''
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--from' && argv[i + 1]) from = argv[++i]
    else if (arg === '--file' && argv[i + 1]) file = argv[++i]
    else if (arg === '--help' || arg === '-h') {
      console.log(`Usage: node scripts/db-restore.mjs [--from prod|snapshot] [--file path.sql]`)
      process.exit(0)
    }
  }
  return { from, file }
}

function clientDumpsDir() {
  const fromEnv = String(process.env.CLIENT_DB_DUMPS_DIR || loadDotEnv().CLIENT_DB_DUMPS_DIR || '').trim()
  return fromEnv || DEFAULT_CLIENT_DUMPS_DIR
}

function latestClientDump() {
  const dir = clientDumpsDir()
  if (!existsSync(dir)) {
    console.error('[db:restore] Client dumps folder not found:', dir)
    console.error('[db:restore] Set CLIENT_DB_DUMPS_DIR in .env to the shared folder from the client.')
    process.exit(1)
  }
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .map((f) => {
      const full = join(dir, f)
      return { full, name: f, mtime: statSync(full).mtimeMs }
    })
    .sort((a, b) => {
      const dateA = a.name.match(/(\d{8})/)?.[1] || ''
      const dateB = b.name.match(/(\d{8})/)?.[1] || ''
      if (dateA !== dateB) return dateB.localeCompare(dateA)
      return b.mtime - a.mtime
    })
  if (!files.length) {
    console.error('[db:restore] No .sql files in', dir)
    process.exit(1)
  }
  return files[0].full
}

function resolveSource({ from, file }) {
  if (file) return file
  if (from === 'snapshot') {
    if (!existsSync(snapshotFile)) {
      console.error('[db:restore] Missing', snapshotFile)
      process.exit(1)
    }
    return snapshotFile
  }
  if (from === 'client' || from === 'prod') return latestClientDump()
  console.error('[db:restore] Unknown --from value:', from)
  process.exit(1)
}

function sanitizeSql(sql) {
  return sql.replace(/(?m)^ALTER .* OWNER TO [^;]+;\r?\n/g, '')
}

function needsSchemaReset(sql) {
  return !/DROP\s+(TABLE|SCHEMA)/i.test(sql)
}

function runPsql(url, args) {
  execFileSync(resolvePsql(), [url, ...args], { stdio: 'inherit' })
}

function restorePostgres(url, sourcePath) {
  let sql = readFileSync(sourcePath, 'utf8')
  const hadOwnerLines = /OWNER TO/i.test(sql)
  if (hadOwnerLines) sql = sanitizeSql(sql)

  const tempPath = join(tmpdir(), `kinfo2-db-restore-${Date.now()}.sql`)
  writeFileSync(tempPath, sql, 'utf8')

  try {
    if (needsSchemaReset(sql)) {
      console.log('[db:restore] Resetting public schema (dump has no DROP/CLEAN)...')
      runPsql(url, ['-v', 'ON_ERROR_STOP=1', '-c', 'DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO CURRENT_USER; GRANT ALL ON SCHEMA public TO public;'])
    }
    console.log('[db:restore] Importing', sourcePath)
    runPsql(url, ['-v', 'ON_ERROR_STOP=1', '-f', tempPath])
  } finally {
    try {
      unlinkSync(tempPath)
    } catch {
      /* ignore */
    }
  }
}

function restoreSqlite(url, sourcePath) {
  const raw = url.slice('file:'.length).replace(/^\.\//, '')
  const dbPath = raw.startsWith('/') ? raw : join(root, raw)
  mkdirSync(dirname(dbPath), { recursive: true })
  if (existsSync(dbPath)) {
    for (const suffix of ['', '-wal', '-shm']) {
      try {
        unlinkSync(dbPath + suffix)
      } catch {
        /* ignore */
      }
    }
  }
  console.log('[db:restore] Importing into', dbPath)
  execFileSync(resolveSqlite3(), [dbPath], { input: readFileSync(sourcePath, 'utf8'), stdio: ['pipe', 'inherit', 'inherit'] })
}

const env = { ...loadDotEnv(), ...process.env }
const { from, file } = parseArgs()
const sourcePath = resolveSource({ from, file })
const useSqlite = String(env.PAYLOAD_DATABASE || 'sqlite').toLowerCase() === 'sqlite'
const dbUrl = String(env.DATABASE_URL || '').trim()

console.log('[db:restore] Source:', sourcePath)
if (useSqlite || dbUrl.startsWith('file:')) {
  restoreSqlite(dbUrl || 'file:./payload.db', sourcePath)
} else {
  if (!dbUrl) {
    console.error('[db:restore] DATABASE_URL required for Postgres restore')
    process.exit(1)
  }
  restorePostgres(dbUrl, sourcePath)
}

console.log('[db:restore] Done. Run pnpm run db:verify to check counts.')
