/**
 * Remove orphaned home_page block tables/enums from a partial dev push
 * (before dbName shortening). Safe when home structured blocks were never migrated.
 */
import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const envPath = path.join(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '')
  }
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

const { rows: tables } = await client.query(`
  SELECT tablename FROM pg_tables
  WHERE schemaname = 'public'
    AND (
      tablename LIKE 'home_page_blocks_hero%'
      OR tablename LIKE 'home_page_blocks_home_%'
    )
  ORDER BY tablename
`)

const { rows: enums } = await client.query(`
  SELECT typname FROM pg_type
  WHERE typname LIKE 'enum_home_page_blocks_hero%'
     OR typname LIKE 'enum_home_page_blocks_home_%'
  ORDER BY typname
`)

console.log(`Found ${tables.length} orphaned table(s), ${enums.length} orphaned enum(s)`)

for (const { tablename } of tables) {
  console.log(`  DROP TABLE "${tablename}" CASCADE`)
  await client.query(`DROP TABLE IF EXISTS "${tablename}" CASCADE`)
}

for (const { typname } of enums) {
  console.log(`  DROP TYPE "${typname}" CASCADE`)
  await client.query(`DROP TYPE IF EXISTS "${typname}" CASCADE`)
}

await client.end()
console.log('Cleanup complete.')
