/**
 * Migrate Payload CMS data from SQLite to PostgreSQL via Local API.
 *
 * Usage (from payload-site/):
 *   pnpm cms:migrate-db -- --all
 *   pnpm cms:migrate-db -- --export
 *   pnpm cms:migrate-db -- --import
 *   pnpm cms:migrate-db -- --all --dry-run
 *   pnpm cms:migrate-db -- --all --source-db ./payload.db
 */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import { loadDotEnv } from './s3MigrationUtils'

const EXPORT_DIR = path.join(process.cwd(), 'db', 'migration-export')

const COLLECTIONS = [
  'users',
  'media',
  'blogTags',
  'blogAuthors',
  'blogPosts',
  'caseStudies',
  'whitepapers',
  'pages',
] as const

const GLOBALS = ['homePage', 'siteSettings', 'navigation', 'footer'] as const

type Phase = 'export' | 'import' | 'all'

type Cli = {
  phase: Phase
  dryRun: boolean
  sourceDb: string
  postgresUrl: string
  batchSize: number
  skipCollections: Set<string>
}

function parseCli(argv = process.argv.slice(2)): Cli {
  let phase: Phase = 'all'
  let dryRun = false
  let sourceDb = './payload.db'
  let postgresUrl = process.env.DATABASE_URL || ''
  let batchSize = 50
  const skipCollections = new Set<string>()

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--export') phase = 'export'
    if (arg === '--import') phase = 'import'
    if (arg === '--all') phase = 'all'
    if (arg === '--dry-run') dryRun = true
    if (arg === '--source-db' && argv[i + 1]) sourceDb = argv[++i]
    if (arg === '--postgres-url' && argv[i + 1]) postgresUrl = argv[++i]
    if (arg === '--batch-size' && argv[i + 1]) batchSize = Math.max(1, Number(argv[++i]) || 50)
    if (arg === '--skip' && argv[i + 1]) {
      argv[++i].split(',').forEach((s) => skipCollections.add(s.trim()))
    }
  }

  return { phase, dryRun, sourceDb, postgresUrl, batchSize, skipCollections }
}

function runPhaseScript(phase: 'export' | 'import', cli: Cli) {
  const scriptPath = path.join(process.cwd(), 'src', 'scripts', 'migrateSqliteToPostgres.ts')
  const args = [
    'tsx',
    scriptPath,
    `--${phase}`,
    '--batch-size',
    String(cli.batchSize),
    '--source-db',
    cli.sourceDb,
  ]
  if (cli.dryRun) args.push('--dry-run')
  if (cli.postgresUrl) args.push('--postgres-url', cli.postgresUrl)
  if (cli.skipCollections.size) args.push('--skip', [...cli.skipCollections].join(','))

  const env: NodeJS.ProcessEnv = { ...process.env }
  if (phase === 'export') {
    env.PAYLOAD_DATABASE = 'sqlite'
    env.DATABASE_URL = cli.sourceDb.startsWith('file:') ? cli.sourceDb : `file:${cli.sourceDb}`
  } else {
    env.PAYLOAD_DATABASE = 'postgres'
    env.DATABASE_URL = cli.postgresUrl
  }

  const result = spawnSync('pnpm', args, {
    cwd: process.cwd(),
    env,
    stdio: 'inherit',
    shell: true,
  })

  if (result.status !== 0) {
    throw new Error(`${phase} phase failed with exit code ${result.status}`)
  }
}

async function getPayloadClient() {
  const { getPayload } = await import('payload')
  const config = (await import('@/payload.config')).default
  return getPayload({ config })
}

function stripDoc(doc: Record<string, unknown>) {
  const out = { ...doc }
  delete out.id
  return out
}

async function exportAll(cli: Cli) {
  const payload = await getPayloadClient()
  fs.mkdirSync(EXPORT_DIR, { recursive: true })

  const manifest: Record<string, number> = {}

  for (const slug of COLLECTIONS) {
    if (cli.skipCollections.has(slug)) continue
    const docs: Record<string, unknown>[] = []
    let page = 1
    while (true) {
      const res = await payload.find({
        collection: slug as never,
        limit: cli.batchSize,
        page,
        depth: 0,
        pagination: true,
      })
      docs.push(...(res.docs as Record<string, unknown>[]))
      if (!res.hasNextPage) break
      page += 1
    }
    const file = path.join(EXPORT_DIR, `${slug}.json`)
    if (!cli.dryRun) fs.writeFileSync(file, JSON.stringify(docs, null, 2), 'utf8')
    manifest[slug] = docs.length
    console.log(`[export] ${slug}: ${docs.length}`)
  }

  for (const slug of GLOBALS) {
    const doc = await payload.findGlobal({ slug, depth: 0 })
    const file = path.join(EXPORT_DIR, `global-${slug}.json`)
    if (!cli.dryRun) fs.writeFileSync(file, JSON.stringify(doc, null, 2), 'utf8')
    manifest[`global:${slug}`] = 1
    console.log(`[export] global:${slug}: 1`)
  }

  const manifestPath = path.join(EXPORT_DIR, 'manifest.json')
  if (!cli.dryRun) fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8')
  console.log('[export] done', manifest)
  await payload.db.destroy?.()
}

function sqlitePathFromUrl(url: string) {
  const u = url.trim()
  const raw = u.startsWith('file:') ? u.slice('file:'.length) : u
  return path.isAbsolute(raw) ? raw : path.join(process.cwd(), raw.replace(/^\.\//, ''))
}

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL'
  return `'${String(value).replace(/'/g, "''")}'`
}

function runPsql(postgresUrl: string, sql: string) {
  const psql =
    process.platform === 'win32'
      ? 'C:\\Program Files\\PostgreSQL\\17\\bin\\psql.exe'
      : 'psql'
  const psqlUrl = new URL(postgresUrl)
  psqlUrl.searchParams.delete('uselibpqcompat')
  const tmp = path.join(process.cwd(), 'db', 'migration-export', `_psql-${Date.now()}.sql`)
  fs.mkdirSync(path.dirname(tmp), { recursive: true })
  fs.writeFileSync(tmp, sql, 'utf8')
  try {
    execFileSync(psql, [psqlUrl.toString(), '-v', 'ON_ERROR_STOP=1', '-f', tmp], { stdio: 'inherit' })
  } finally {
    fs.unlinkSync(tmp)
  }
}

function importUsersFromSqlite(sourceDb: string, postgresUrl: string, dryRun: boolean) {
  const dbPath = sqlitePathFromUrl(sourceDb)
  const row = execFileSync(
    'sqlite3',
    [dbPath, `-separator`, '|', `SELECT id, email, name, role, salt, hash, created_at, updated_at FROM users LIMIT 1;`],
    { encoding: 'utf8' },
  ).trim()
  if (!row) {
    console.log('[import] users: none in source')
    return 0
  }

  const [id, email, name, role, salt, hash, createdAt, updatedAt] = row.split('|')
  if (dryRun) {
    console.log(`[import] users (dry-run): would import ${email}`)
    return 1
  }

  const sql = `
    INSERT INTO users (id, email, name, role, salt, hash, created_at, updated_at)
    VALUES (
      ${Number(id)},
      '${email.replace(/'/g, "''")}',
      '${name.replace(/'/g, "''")}',
      '${role}',
      '${salt}',
      '${hash}',
      '${createdAt}',
      '${updatedAt}'
    )
    ON CONFLICT (id) DO NOTHING;
    SELECT setval('users_id_seq', GREATEST((SELECT MAX(id) FROM users), 1));
  `

  runPsql(postgresUrl, sql)
  console.log(`[import] users: 1 (${email})`)
  return 1
}

function importMediaFromSqlite(sourceDb: string, postgresUrl: string, dryRun: boolean) {
  const dbPath = sqlitePathFromUrl(sourceDb)
  const raw = execFileSync('sqlite3', [dbPath, '-json', 'SELECT * FROM media ORDER BY id'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).trim()
  const rows = JSON.parse(raw || '[]') as Array<Record<string, unknown>>
  if (!rows.length) {
    console.log('[import] media: none in source')
    return 0
  }
  if (dryRun) {
    console.log(`[import] media (dry-run): would import ${rows.length}`)
    return rows.length
  }

  const cols = [
    'id', 'alt', 'caption', 'legacy_image_url', 'prefix', 'updated_at', 'created_at', 'url',
    'thumbnail_u_r_l', 'filename', 'mime_type', 'filesize', 'width', 'height', 'focal_x', 'focal_y',
    'sizes_card_url', 'sizes_card_width', 'sizes_card_height', 'sizes_card_mime_type',
    'sizes_card_filesize', 'sizes_card_filename', 'sizes_thumb_url', 'sizes_thumb_width',
    'sizes_thumb_height', 'sizes_thumb_mime_type', 'sizes_thumb_filesize', 'sizes_thumb_filename',
  ]

  const batchSize = 25
  let imported = 0
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    const values = batch
      .map((row) => `(${cols.map((c) => sqlLiteral(row[c])).join(', ')})`)
      .join(',\n')
    const sql = `
      INSERT INTO media (${cols.join(', ')})
      VALUES ${values}
      ON CONFLICT (id) DO NOTHING;
    `
    runPsql(postgresUrl, sql)
    imported += batch.length
    console.log(`[import] media: ${imported}/${rows.length}`)
  }

  runPsql(postgresUrl, `SELECT setval('media_id_seq', GREATEST((SELECT MAX(id) FROM media), 1));`)
  return imported
}

async function importCollection(
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  slug: string,
  docs: Record<string, unknown>[],
  dryRun: boolean,
) {
  let imported = 0
  for (const doc of docs) {
    const id = doc.id
    const data = stripDoc(doc)
    if (dryRun) {
      imported += 1
      continue
    }
    try {
      await payload.create({
        collection: slug as never,
        data: { ...data, id } as never,
        depth: 0,
      })
      imported += 1
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('unique') || msg.includes('duplicate')) {
        console.warn(`[import] skip duplicate ${slug} id=${String(id)}`)
        continue
      }
      throw err
    }
    if (imported % 100 === 0) console.log(`[import] ${slug}: ${imported}/${docs.length}`)
  }
  return imported
}

async function importAll(cli: Cli) {
  if (!fs.existsSync(EXPORT_DIR)) {
    throw new Error(`Export dir missing: ${EXPORT_DIR}. Run --export first.`)
  }

  const payload = await getPayloadClient()
  const manifest = JSON.parse(
    fs.readFileSync(path.join(EXPORT_DIR, 'manifest.json'), 'utf8'),
  ) as Record<string, number>

  const report: Record<string, { expected: number; imported: number }> = {}

  const usersImported = importUsersFromSqlite(cli.sourceDb, cli.postgresUrl, cli.dryRun)
  report.users = { expected: manifest.users ?? 1, imported: usersImported }

  const mediaImported = importMediaFromSqlite(cli.sourceDb, cli.postgresUrl, cli.dryRun)
  report.media = { expected: manifest.media ?? mediaImported, imported: mediaImported }

  for (const slug of COLLECTIONS) {
    if (slug === 'users' || slug === 'media') continue
    if (cli.skipCollections.has(slug)) continue
    const file = path.join(EXPORT_DIR, `${slug}.json`)
    if (!fs.existsSync(file)) continue
    const docs = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown>[]
    const imported = await importCollection(payload, slug, docs, cli.dryRun)
    report[slug] = { expected: manifest[slug] ?? docs.length, imported }
    console.log(`[import] ${slug}: ${imported}/${docs.length}`)
  }

  for (const slug of GLOBALS) {
    const file = path.join(EXPORT_DIR, `global-${slug}.json`)
    if (!fs.existsSync(file)) continue
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown>
    if (!cli.dryRun) {
      await payload.updateGlobal({
        slug,
        data: stripDoc(data) as never,
        depth: 0,
      })
    }
    report[`global:${slug}`] = { expected: 1, imported: 1 }
    console.log(`[import] global:${slug}: 1`)
  }

  for (const [key, counts] of Object.entries(report)) {
    if (counts.imported !== counts.expected) {
      console.warn(`[import] count mismatch ${key}: expected ${counts.expected}, got ${counts.imported}`)
    }
  }

  console.log('[import] done', report)
  await payload.db.destroy?.()
}

async function main() {
  loadDotEnv()
  const cli = parseCli()

  if (!cli.postgresUrl && (cli.phase === 'import' || cli.phase === 'all')) {
    cli.postgresUrl =
      process.env.DATABASE_URL || 'postgres://kinfo2:kinfo2_local_dev@localhost:5432/kinfo2_payload'
  }

  if (cli.phase === 'all') {
    console.log('[migrate-db] phase 1/2: export from SQLite')
    runPhaseScript('export', cli)
    console.log('[migrate-db] phase 2/2: import to PostgreSQL')
    runPhaseScript('import', cli)
    return
  }

  if (cli.phase === 'export') {
    await exportAll(cli)
    return
  }

  await importAll(cli)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[migrate-db] failed:', err)
    process.exit(1)
  })
