/**
 * Migrate marketing landing pages (technology, product) from htmlEmbed card grids to cardGrid blocks.
 * Industries keeps rich industry-landing-card HTML until a dedicated block ships.
 *
 * Usage:
 *   pnpm cms:migrate-marketing-landings
 *   pnpm cms:migrate-marketing-landings --apply
 */
process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'

import { migrateMarketingLandingLayout } from '@/lib/migrate/marketingLayoutMigrate'
import { sanitizeLayoutForSave } from '@/lib/migrate/innerPageLayoutMigrate'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')
const slugArg = process.argv.find((a) => a.startsWith('--slug='))?.slice('--slug='.length)

async function main() {
  const payload = await getPayloadClient()
  let updated = 0

  const result = await payload.find({
    collection: 'pages',
    where: slugArg
      ? { slug: { equals: slugArg } }
      : { slug: { in: ['technology', 'product'] } },
    limit: 10,
    depth: 0,
  })

  for (const doc of result.docs) {
    const row = doc as Record<string, unknown>
    const slug = String(row.slug || '')
    const { layout, changed, notes } = migrateMarketingLandingLayout(slug, row.layout)
    if (!changed) continue

    updated += 1
    console.log(`${apply ? '[apply]' : '[dry-run]'} ${slug} → ${notes.join(', ')}`)

    if (!apply) continue

    await payload.update({
      collection: 'pages',
      id: row.id as never,
      data: { layout: sanitizeLayoutForSave(layout) } as never,
      overrideAccess: true,
      context: { disableHooks: true },
    })
  }

  console.log(
    `\n${apply ? 'Updated' : 'Would update'} ${updated} marketing landing(s).` +
      (apply ? '' : ' Re-run with --apply to persist.'),
  )
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
