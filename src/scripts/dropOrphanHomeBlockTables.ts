/**
 * Drop unused home_page block tables left from old layout configs (all empty).
 * Keeps home_page, html_embed, and unique_ip_accelerators.
 *
 * Usage: pnpm exec tsx src/scripts/dropOrphanHomeBlockTables.ts [--apply]
 */
import { loadDotEnv } from './s3MigrationUtils'

loadDotEnv()

const KEEP = new Set(['home_page', 'home_page_unique_ip_accelerators', 'home_page_blocks_html_embed'])
const apply = process.argv.includes('--apply')

async function main() {
  const { Client } = await import('pg')
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()

  const tables = await client.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name LIKE 'home_page%'
     ORDER BY table_name`,
  )

  const toDrop = tables.rows.map((r) => r.table_name).filter((t) => !KEEP.has(t))
  if (!toDrop.length) {
    console.log('No orphan home_page tables to drop.')
    await client.end()
    return
  }

  console.log(`${apply ? 'Dropping' : 'Would drop'} ${toDrop.length} table(s):`)
  toDrop.forEach((t) => console.log(`  ${t}`))

  if (!apply) {
    console.log('\nRe-run with --apply to execute.')
    await client.end()
    return
  }

  for (const table of toDrop) {
    await client.query(`DROP TABLE IF EXISTS "${table}" CASCADE`)
  }

  console.log('\nDone.')
  await client.end()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
