/**
 * Migrate capability/* pages from legacy htmlEmbed sections to structured layout blocks.
 *
 * Converts: metricsBar, approachV2, caseStudiesRow, industryFocus, knowledgeHub, faq
 * Strips redundant htmlEmbed when structured block already exists.
 *
 * Usage:
 *   pnpm cms:migrate-capability-layouts
 *   pnpm cms:migrate-capability-layouts --apply
 *   pnpm cms:migrate-capability-layouts --apply --slug=capability/ai-and-ml-services
 */
process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'

import { migrateCapabilityPageLayoutFull, sanitizeLayoutForSave } from '@/lib/migrate/innerPageLayoutMigrate'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')
const slugArg = process.argv.find((a) => a.startsWith('--slug='))?.slice('--slug='.length)
const skipBackup = process.argv.includes('--skip-backup')

async function main() {
  const payload = await getPayloadClient()
  let updated = 0
  let page = 1
  let hasMore = true

  while (hasMore) {
    const result = await payload.find({
      collection: 'pages',
      where: slugArg
        ? { slug: { equals: slugArg } }
        : { slug: { contains: 'capability/' } },
      limit: 50,
      page,
      pagination: !slugArg,
      depth: 0,
    })

    for (const doc of result.docs) {
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || '')
      if (!slug.startsWith('capability/')) continue
      if (skipBackup && slug.endsWith('-v3')) continue

      const dyn = (row.dynamicSections || {}) as Record<string, unknown>
      const { layout, changed, notes } = migrateCapabilityPageLayoutFull(slug, row.layout, dyn)
      if (!changed) continue

      updated += 1
      console.log(`${apply ? '[apply]' : '[dry-run]'} ${slug} → ${notes.join(', ')}`)

      if (!apply) continue

      const dynPatch: Record<string, unknown> = { ...dyn }
      dynPatch.approachUseCmsContent = true
      dynPatch.industryFocusUseCmsContent = true
      dynPatch.clientImpactEnabled = false
      dynPatch.knowledgeHubEnabled = false

      await payload.update({
        collection: 'pages',
        id: row.id as never,
        data: {
          layout: sanitizeLayoutForSave(layout),
          dynamicSections: dynPatch,
        } as never,
        overrideAccess: true,
        context: { disableHooks: true },
      })
    }

    if (slugArg) break
    hasMore = result.hasNextPage
    page += 1
  }

  console.log(
    `\n${apply ? 'Updated' : 'Would update'} ${updated} capability page(s).` +
      (apply ? '' : ' Re-run with --apply to persist.'),
  )
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
