/**
 * Audit htmlEmbed usage across Pages + Home global.
 *
 * Usage: pnpm cms:audit-html-embeds [--csv]
 */
import fs from 'node:fs'
import path from 'node:path'

import {
  countBlocksByType,
  fingerprintHtmlEmbed,
  LAYOUT_BLOCK_SCOPE_NOTE,
  suggestBlockTypeFromHtml,
} from '@/lib/layoutRegistry'
import { getPayloadClient } from './legacyMigrationUtils'

type Row = {
  source: string
  slug: string
  index: number
  label: string
  fingerprint: string
  suggested: string
  duplicateOf: string
}

const asCsv = process.argv.includes('--csv')

function scanLayout(source: string, slug: string, layout: unknown): Row[] {
  if (!Array.isArray(layout)) return []
  const rows: Row[] = []
  const seen = new Map<string, number>()

  layout.forEach((block, index) => {
    if (!block || typeof block !== 'object') return
    const b = block as Record<string, unknown>
    if (b.blockType !== 'htmlEmbed') return
    const html = String(b.html || '')
    const label = String(b.label || b.blockName || '')
    const fingerprint = fingerprintHtmlEmbed(html, label)
    const suggested = suggestBlockTypeFromHtml(html, label) || '—'
    const prev = seen.get(fingerprint)
    const duplicateOf = prev !== undefined ? String(prev) : ''
    if (!duplicateOf) seen.set(fingerprint, index)
    rows.push({ source, slug, index, label, fingerprint, suggested, duplicateOf })
  })

  return rows
}

async function main() {
  const payload = await getPayloadClient()
  const allRows: Row[] = []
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
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || row.id)
      allRows.push(...scanLayout('pages', slug, row.layout))
      const embedCount = scanLayout('pages', slug, row.layout).length
      if (embedCount > 0) {
        const structured = ['metricsBar', 'caseStudiesRow', 'industryFocus', 'knowledgeHub', 'capabilityPortfolio']
          .map((t) => `${t}:${countBlocksByType(row.layout, t)}`)
          .join(' ')
        console.log(`[pages] ${slug} — htmlEmbed:${embedCount} structured[${structured}]`)
      }
    }
    hasMore = result.hasNextPage
    page += 1
  }

  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 }).catch(() => null)
  if (home) {
    allRows.push(...scanLayout('homePage', 'home', (home as Record<string, unknown>).layout))
    const embedCount = scanLayout('homePage', 'home', (home as Record<string, unknown>).layout).length
    console.log(`[homePage] home — htmlEmbed:${embedCount}`)
  }

  console.log(`\n${LAYOUT_BLOCK_SCOPE_NOTE}`)
  console.log(`Total htmlEmbed blocks: ${allRows.length}`)

  const bySuggested = new Map<string, number>()
  for (const row of allRows) {
    bySuggested.set(row.suggested, (bySuggested.get(row.suggested) || 0) + 1)
  }
  console.log('\nSuggested migrations:')
  for (const [key, count] of [...bySuggested.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${key}: ${count}`)
  }

  if (asCsv) {
    const outPath = path.join(process.cwd(), 'docs', 'html-embed-audit.csv')
    const header = 'source,slug,index,label,fingerprint,suggested,duplicateOf\n'
    const body = allRows
      .map((r) =>
        [r.source, r.slug, r.index, r.label, r.fingerprint, r.suggested, r.duplicateOf]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n')
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, header + body, 'utf8')
    console.log(`\nWrote ${outPath}`)
  }

  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
