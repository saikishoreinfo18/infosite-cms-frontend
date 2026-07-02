import { sql } from '@payloadcms/db-postgres'

import { getPayloadClient } from './legacyMigrationUtils'

async function main() {
  const payload = await getPayloadClient()
  const db = payload.db

  for (const table of ['pages_blocks_industry_focus_tabs', 'home_page_blocks_industry_focus_tabs']) {
    await db.execute({
      drizzle: db.drizzle,
      sql: sql.raw(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS tab_key varchar`),
    })
    console.log(`[schema] tab_key column ready on ${table}`)
  }

  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
