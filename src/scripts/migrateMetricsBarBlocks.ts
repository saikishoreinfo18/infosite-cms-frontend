/**
 * Migrate legacy sd-metrics-bar htmlEmbed blocks to metricsBar layout blocks.
 *
 * Usage: pnpm cms:migrate-metrics-bar [--apply] [--slug capability/ai-and-ml-services]
 */
import {
  isLegacyMetricsHtmlEmbed,
  migrateLayoutMetricsBar,
  parseMetricsBarFromHtml,
} from '@/lib/migrate/metricsBarLayout'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')
const slugArg = process.argv.find((a) => a.startsWith('--slug='))?.slice('--slug='.length)

const DEFAULT_METRICS_ITEMS = [
  { value: '2.4M+', label: 'Annual OPEX Saved', description: 'Measured delivery impact' },
  { value: '85%', label: 'Manual Effort Reduced', description: 'Automated operational workflows' },
  { value: '3.5x', label: 'Delivery Speed', description: 'Faster release cycle outcomes' },
  { value: '90%', label: 'Risk Mitigation', description: 'Lower incident and rework cost' },
]

function patchLayout(layout: unknown): { layout: Record<string, unknown>[]; changed: boolean } {
  if (!Array.isArray(layout)) return { layout: [], changed: false }
  let changed = false
  let items = [...DEFAULT_METRICS_ITEMS]

  for (const block of layout) {
    if (isLegacyMetricsHtmlEmbed(block)) {
      const parsed = parseMetricsBarFromHtml(String((block as Record<string, unknown>).html || ''))
      if (parsed.length) items = parsed
      changed = true
      break
    }
  }

  if (!changed) return { layout: layout as Record<string, unknown>[], changed: false }
  return { layout: migrateLayoutMetricsBar(layout, items), changed: true }
}

async function main() {
  const payload = await getPayloadClient()
  let updated = 0
  let page = 1
  let hasMore = true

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
      const slug = String(row.slug || row.id)
      const { layout, changed } = patchLayout(row.layout)
      if (!changed) continue
      updated += 1
      console.log(apply ? `[apply] ${slug}` : `[dry-run] ${slug}`)

      if (apply) {
        await payload.update({
          collection: 'pages',
          id: row.id as never,
          data: { layout } as never,
          overrideAccess: true,
          context: { disableHooks: true },
        })
      }
    }

    if (slugArg) break
    hasMore = result.hasNextPage
    page += 1
  }

  console.log(`${apply ? 'Updated' : 'Would update'} ${updated} page(s). Re-run with --apply to persist.`)
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
