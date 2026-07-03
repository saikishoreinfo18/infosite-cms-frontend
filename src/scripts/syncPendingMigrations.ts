/**
 * Reconcile payload_migrations when the DB schema was applied via dev push
 * but migration rows were never recorded. Then runs pending migrations.
 *
 * Usage: pnpm cms:sync-migrations
 */
import { sql } from '@payloadcms/db-postgres'
import type { PostgresAdapter } from '@payloadcms/db-postgres'

import { loadDotEnv } from './s3MigrationUtils'

loadDotEnv()

const { getPayloadClient } = await import('@/lib/payload')

const STALE_MIGRATIONS: Array<{ name: string; probeTable: string; batch: number }> = [
  { name: '20260627_093642_qa_fixes_june2026', probeTable: 'pages_rels', batch: 3 },
  { name: '20260629_080536_qa_schema_june2026_phase2', probeTable: 'home_page_unique_ip_accelerators', batch: 4 },
  { name: '20260701_165100_layout_blocks_june2026', probeTable: 'pages_blocks_metrics_bar', batch: 5 },
]

async function tableExists(db: PostgresAdapter, table: string): Promise<boolean> {
  const result = await db.execute({
    drizzle: db.drizzle,
    sql: sql`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = ${table}
      ) AS "exists"
    `,
  })
  return Boolean(result.rows?.[0]?.exists)
}

async function migrationRecorded(db: PostgresAdapter, name: string): Promise<boolean> {
  const result = await db.execute({
    drizzle: db.drizzle,
    sql: sql`SELECT 1 AS ok FROM payload_migrations WHERE name = ${name} LIMIT 1`,
  })
  return Boolean(result.rows?.[0])
}

async function recordMigration(db: PostgresAdapter, name: string, batch: number): Promise<void> {
  await db.execute({
    drizzle: db.drizzle,
    sql: sql`
      INSERT INTO payload_migrations (name, batch, updated_at, created_at)
      VALUES (${name}, ${batch}, NOW(), NOW())
    `,
  })
}

async function main() {
  const payload = await getPayloadClient()
  const db = payload.db as PostgresAdapter

  console.log('[sync-migrations] Checking stale migration records…')

  for (const entry of STALE_MIGRATIONS) {
    const recorded = await migrationRecorded(db, entry.name)
    if (recorded) {
      console.log(`  ✓ ${entry.name} already recorded`)
      continue
    }

    const exists = await tableExists(db, entry.probeTable)
    if (!exists) {
      console.log(`  · ${entry.name} — probe table "${entry.probeTable}" missing; will run via migrate`)
      continue
    }

    await recordMigration(db, entry.name, entry.batch)
    console.log(`  ✓ Recorded ${entry.name} (schema already present)`)
  }

  console.log('[sync-migrations] Migration records synced.')
  console.log('[sync-migrations] Restart the dev server (pnpm dev:clean) so Payload admin picks up new layout blocks.')
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error('[sync-migrations] Failed:', err)
  process.exit(1)
})
