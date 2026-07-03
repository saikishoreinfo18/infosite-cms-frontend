import fs from 'fs'
import path from 'path'
import pg from 'pg'

const envPath = path.join(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '')
  }
}

process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'
process.env.PAYLOAD_HOME_STRUCTURED_BLOCKS = 'true'

const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config.ts')
const payload = await getPayload({ config })
const raw = payload.db.rawTables || {}
const enums = payload.db.enums || {}

function pgType(col) {
  switch (col.type) {
    case 'integer':
      return 'integer'
    case 'boolean':
      return 'boolean'
    case 'text':
      return 'text'
    case 'varchar':
      return 'varchar'
    case 'enum':
      return `"${col.enumName}"`
    case 'timestamp':
      return 'timestamp(3) with time zone'
    case 'uuid':
      return 'uuid'
    case 'jsonb':
      return 'jsonb'
    case 'numeric':
      return 'numeric'
    default:
      return 'varchar'
  }
}

function toSnakeCol(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/ID$/g, '_id')
    .replace(/_image$/i, '_image_id')
    .toLowerCase()
}

function defaultSql(col) {
  if (col.defaultRandom) return ' DEFAULT gen_random_uuid()'
  if (col.defaultNow) return ' DEFAULT now()'
  if (col.default === undefined || col.default === null) return ''
  if (typeof col.default === 'boolean') return ` DEFAULT ${col.default}`
  if (typeof col.default === 'number') return ` DEFAULT ${col.default}`
  return ` DEFAULT '${String(col.default).replace(/'/g, "''")}'`
}

const tableNames = Object.keys(raw)
  .filter((k) => k.startsWith('home_page_blocks_home_'))
  .sort((a, b) => a.length - b.length)

const enumNames = new Set()
for (const name of tableNames) {
  for (const col of Object.values(raw[name].columns)) {
    if (col.type === 'enum' && col.enumName) enumNames.add(col.enumName)
  }
}

const statements = []

for (const enumName of [...enumNames].sort()) {
  const e = enums[enumName]
  if (!e) continue
  const values = e.enumValues || e.values || []
  if (!values.length) continue
  const vals = values.map((v) => `'${v}'`).join(', ')
  statements.push(`DO $$ BEGIN CREATE TYPE "public"."${enumName}" AS ENUM(${vals}); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`)
}

for (const name of tableNames) {
  const table = raw[name]
  const colDefs = Object.values(table.columns).map((col) => {
    let line = `"${col.name}" ${pgType(col)}`
    if (col.primaryKey) line += ' PRIMARY KEY NOT NULL'
    else if (col.notNull) line += ' NOT NULL'
  else line += ''
    line += defaultSql(col)
    return line
  })
  statements.push(`CREATE TABLE IF NOT EXISTS "${name}" (\n  ${colDefs.join(',\n  ')}\n);`)
}

for (const name of tableNames) {
  const fks = raw[name].foreignKeys || {}
  for (const fk of Object.values(fks)) {
    const cols = fk.columns.map((c) => `"${toSnakeCol(c)}"`).join(', ')
    const refCols = fk.foreignColumns.map((c) => `"${c.name}"`).join(', ')
    const refTable = fk.foreignColumns[0]?.table
    const onDelete = fk.onDelete ? ` ON DELETE ${fk.onDelete}` : ''
    statements.push(
      `DO $$ BEGIN ALTER TABLE "${name}" ADD CONSTRAINT "${fk.name}" FOREIGN KEY (${cols}) REFERENCES "public"."${refTable}"(${refCols})${onDelete}; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    )
  }
}

for (const name of tableNames) {
  const idxs = raw[name].indexes || {}
  for (const idx of Object.values(idxs)) {
    const on = (Array.isArray(idx.on) ? idx.on : [idx.on]).map((c) => `"${toSnakeCol(c)}"`).join(', ')
    const unique = idx.unique ? 'UNIQUE ' : ''
    statements.push(`CREATE ${unique}INDEX IF NOT EXISTS "${idx.name}" ON "${name}" USING btree (${on});`)
  }
}

const outPath = path.join(process.cwd(), 'scripts', 'home-structured-schema.sql')
fs.writeFileSync(outPath, statements.join('\n\n'))
console.log(`Wrote ${statements.length} statement(s) to ${outPath}`)

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
for (const stmt of statements) {
  try {
    await client.query(stmt)
  } catch (e) {
    if (e.code === '42P07' || e.code === '42710' || e.code === '42701' || e.code === '42P16') {
      console.log('skip:', e.message.split('\n')[0])
      continue
    }
    console.error('FAIL:', stmt.slice(0, 80))
    throw e
  }
}
console.log('Applied home structured schema.')
await client.end()
await payload.db.destroy?.()
process.exit(0)
