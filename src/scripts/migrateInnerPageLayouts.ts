/**
 * Migrate non-capability pages from legacy htmlEmbed sections to structured blocks.
 *
 * Converts: faq, industryFocus, knowledgeHub; strips redundant embeds when structured blocks exist.
 * Use `cms:migrate-metrics-bar` for sd-metrics-bar pages (AWS/tech partner landings).
 *
 * Usage:
 *   pnpm cms:migrate-inner-layouts
 *   pnpm cms:migrate-inner-layouts --apply
 *   pnpm cms:migrate-inner-layouts --apply --slug=services
 */
process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'

import { buildCapabilityPortfolioBlockFromPages } from '@/lib/capabilitiesPageLayout'
import { migrateInnerPageLayout, applyCapabilityPortfolioToLayout, sanitizeLayoutForSave } from '@/lib/migrate/innerPageLayoutMigrate'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')
const slugArg = process.argv.find((a) => a.startsWith('--slug='))?.slice('--slug='.length)

async function main() {
  const payload = await getPayloadClient()
  let updated = 0
  let page = 1
  let hasMore = true

  let portfolioBlock: Record<string, unknown> | null = null

  while (hasMore) {
    const result = await payload.find({
      collection: 'pages',
      where: slugArg ? { slug: { equals: slugArg } } : undefined,
      limit: 50,
      page,
      pagination: !slugArg,
      depth: 0,
    })

    for (const doc of result.docs) {
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || '')
      if (slug.startsWith('capability/')) continue

      const dyn = (row.dynamicSections || {}) as Record<string, unknown>
      let { layout, changed, notes } = migrateInnerPageLayout(slug, row.layout, dyn)

      if (slug === 'capabilities') {
        if (!portfolioBlock) {
          portfolioBlock = (await buildCapabilityPortfolioBlockFromPages(payload)) as Record<string, unknown>
        }
        const portfolio = applyCapabilityPortfolioToLayout(layout, portfolioBlock)
        if (portfolio.changed) {
          layout = portfolio.layout
          changed = true
          notes.push('capabilityPortfolio')
        }
      }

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

    if (slugArg) break
    hasMore = result.hasNextPage
    page += 1
  }

  console.log(
    `\n${apply ? 'Updated' : 'Would update'} ${updated} inner page(s).` +
      (apply ? '' : ' Re-run with --apply to persist.'),
  )
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
