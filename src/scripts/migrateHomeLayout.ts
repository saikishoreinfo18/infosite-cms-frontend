/**
 * Migrate homePage global from legacy htmlEmbed sections to structured layout blocks.
 *
 * Usage:
 *   pnpm pages:migrate-home-layout
 *   pnpm pages:migrate-home-layout --apply
 */
import { migrateHomePageLayout } from '@/lib/migrate/homePageLayoutMigrate'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')

async function main() {
  const payload = await getPayloadClient()
  console.log('[migrate-home] Loading homePage global…')
  const home = await payload.findGlobal({ slug: 'homePage', depth: 0, select: { layout: true } })
  const row = home as Record<string, unknown>
  console.log('[migrate-home] Transforming layout…')
  const { layout, changed, notes } = migrateHomePageLayout(row.layout)

  if (!changed) {
    console.log('Home layout already migrated (no legacy embeds to convert).')
    return
  }

  console.log(`${apply ? '[apply]' : '[dry-run]'} homePage → ${notes.join(', ')}`)

  if (apply) {
    await payload.updateGlobal({
      slug: 'homePage',
      data: { layout } as never,
      overrideAccess: true,
      context: { disableHooks: true },
    })
    console.log('Updated homePage global.')
  } else {
    console.log('Re-run with --apply to persist.')
  }

  await payload.db.destroy?.()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
