/**
 * Normalize FAQ sections inside pages layout htmlEmbed blocks (capability/service pages).
 * Converts legacy FAQ paragraphs into article-faq-accordion markup for consistent styling.
 *
 * Usage: pnpm cms:migrate-page-faqs [--apply]
 */
import { transformLegacyFaqInHtml } from '@/lib/faqAccordionHtml'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')
const dryRun = !apply

type Block = Record<string, unknown>

function patchPageLayout(layout: unknown): { layout: Block[]; changed: boolean } {
  if (!Array.isArray(layout)) return { layout: [], changed: false }
  let changed = false
  const next = layout.map((block) => {
    if (!block || typeof block !== 'object') return block as Block
    const b = { ...(block as Block) }
    if (b.blockType === 'htmlEmbed' && typeof b.html === 'string') {
      const patched = transformLegacyFaqInHtml(b.html)
      if (patched !== b.html) {
        b.html = patched
        changed = true
      }
    }
    return b
  })
  return { layout: next, changed }
}

async function main() {
  const payload = await getPayloadClient()
  let updated = 0
  let scanned = 0

  let page = 1
  let hasMore = true
  while (hasMore) {
    const result = await payload.find({
      collection: 'pages',
      limit: 50,
      page,
      pagination: true,
      depth: 0,
    })

    for (const doc of result.docs) {
      scanned += 1
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || row.id)
      const { layout, changed } = patchPageLayout(row.layout)
      if (!changed) continue

      updated += 1
      console.log(`[pages] ${slug}`)

      if (!dryRun) {
        await payload.update({
          collection: 'pages',
          id: row.id as never,
          data: { layout } as never,
          overrideAccess: true,
          depth: 0,
        })
      }
    }

    hasMore = result.hasNextPage
    page += 1
  }

  console.log(
    dryRun
      ? `Dry run — ${updated} of ${scanned} pages would be updated. Re-run with --apply.`
      : `Updated ${updated} of ${scanned} pages.`,
  )
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
