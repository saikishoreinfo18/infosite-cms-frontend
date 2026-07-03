/**
 * Summary: pages fully on structured blocks vs remaining htmlEmbed.
 * Usage: pnpm exec tsx src/scripts/summarizeLayoutMigration.ts
 */
import { getPayloadClient } from './legacyMigrationUtils'

function countEmbeds(layout: unknown): number {
  if (!Array.isArray(layout)) return 0
  return layout.filter((b) => b && typeof b === 'object' && (b as Record<string, unknown>).blockType === 'htmlEmbed').length
}

async function main() {
  const payload = await getPayloadClient()
  let totalPages = 0
  let pagesWithEmbed = 0
  let totalEmbeds = 0
  const legacySlugs: string[] = []

  let page = 1
  let hasMore = true
  while (hasMore) {
    const result = await payload.find({ collection: 'pages', limit: 100, page, pagination: true, depth: 0 })
    for (const doc of result.docs) {
      totalPages += 1
      const slug = String((doc as { slug?: string }).slug || '')
      const embeds = countEmbeds((doc as { layout?: unknown }).layout)
      if (embeds > 0) {
        pagesWithEmbed += 1
        totalEmbeds += embeds
        legacySlugs.push(`${slug} (${embeds})`)
      }
    }
    hasMore = result.hasNextPage
    page += 1
  }

  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const homeEmbeds = countEmbeds((home as { layout?: unknown })?.layout)
  totalEmbeds += homeEmbeds

  const capabilityLegacy = legacySlugs.filter((s) => s.startsWith('capability/'))
  const techLegacy = legacySlugs.filter((s) =>
    /^(technology|aws|us|in)\//.test(s.split(' ')[0] || ''),
  )

  console.log('=== Layout migration summary (local DB) ===')
  console.log(`Total pages: ${totalPages}`)
  console.log(`Pages with zero htmlEmbed: ${totalPages - pagesWithEmbed}`)
  console.log(`Pages still using htmlEmbed: ${pagesWithEmbed} (+ home global: ${homeEmbeds > 0 ? 'yes' : 'no'})`)
  console.log(`Total htmlEmbed blocks: ${totalEmbeds}`)
  console.log(`Capability routes with embeds: ${capabilityLegacy.length}`)
  console.log(`Technology/partner routes with embeds: ${techLegacy.length}`)
  console.log('\nRemaining pages with htmlEmbed:')
  for (const row of legacySlugs.sort()) console.log(`  - ${row}`)
  if (homeEmbeds > 0) console.log(`  - home (${homeEmbeds})`)

  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
