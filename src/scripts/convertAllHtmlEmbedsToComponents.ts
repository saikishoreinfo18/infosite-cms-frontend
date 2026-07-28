/**
 * Convert ALL page/home htmlEmbed blocks to structured components on the local DB.
 * Pattern sections are Cheerio-parsed; leftovers become richText + lexicalHtmlEmbed
 * (HTML preserved). Home uses structured defaults (0 embeds).
 *
 * Usage (from payload-site):
 *   pnpm cms:convert-html-to-components           # dry-run
 *   pnpm cms:convert-html-to-components --apply   # persist
 *
 * Always prefers payload-site/.env DATABASE_URL over a polluted shell env.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'
process.env.PAYLOAD_HOME_STRUCTURED_BLOCKS = 'true'

// Force .env DATABASE_URL before Payload loads (shell env often points at the wrong DB).
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..')
const envPath = join(root, '.env')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue
    const i = line.indexOf('=')
    if (i <= 0) continue
    const key = line.slice(0, i).trim()
    if (key !== 'DATABASE_URL' && key !== 'PAYLOAD_DATABASE') continue
    let val = line.slice(i + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    process.env[key] = val
  }
}

type AnyBlock = Record<string, unknown>

const apply = process.argv.includes('--apply')

function visibleWordsFromLayout(layout: unknown): number {
  if (!Array.isArray(layout)) return 0
  const chunks: string[] = []
  const walk = (value: unknown) => {
    if (value == null) return
    if (typeof value === 'string') {
      chunks.push(value.replace(/<[^>]+>/g, ' '))
      return
    }
    if (Array.isArray(value)) {
      value.forEach(walk)
      return
    }
    if (typeof value === 'object') {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (k === 'id' || k === 'blockType' || k === 'blockName') continue
        walk(v)
      }
    }
  }
  walk(layout)
  return chunks
    .join(' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => /[A-Za-z0-9]/.test(w)).length
}

function countEmbeds(layout: unknown): number {
  if (!Array.isArray(layout)) return 0
  return layout.filter((b) => b && typeof b === 'object' && (b as AnyBlock).blockType === 'htmlEmbed')
    .length
}

async function convertPages(payload: any) {
  const {
    migrateCapabilityPageLayoutFull,
    migrateInnerPageLayout,
    sanitizeLayoutForSave,
  } = await import('@/lib/migrate/innerPageLayoutMigrate')
  const { convertHtmlEmbedBlock } = await import('@/lib/migrate/legacySectionParsers')
  const { buildFaqBlockFromHtml, isLegacyFaqEmbed } = await import('@/lib/migrate/faqLayout')

  function convertRemainingEmbeds(
    layout: AnyBlock[],
    dyn?: AnyBlock,
  ): { layout: AnyBlock[]; converted: number } {
    let converted = 0
    const next = layout.map((block) => {
      if (block?.blockType !== 'htmlEmbed') return block
      if (isLegacyFaqEmbed(block)) {
        const faq = buildFaqBlockFromHtml(String(block.html || ''))
        if (faq) {
          converted += 1
          return faq
        }
      }
      converted += 1
      return convertHtmlEmbedBlock(block, dyn)
    })
    return { layout: next, converted }
  }

  const retention: Array<{
    slug: string
    before: number
    after: number
    embedsBefore: number
    embedsAfter: number
    notes: string
  }> = []
  let updated = 0
  let page = 1
  let hasMore = true

  while (hasMore) {
    const result = await payload.find({
      collection: 'pages',
      limit: 25,
      page,
      depth: 0,
      pagination: true,
    })

    for (const doc of result.docs) {
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || '')
      const dyn = (row.dynamicSections || {}) as AnyBlock
      const beforeWords = visibleWordsFromLayout(row.layout)
      const embedsBefore = countEmbeds(row.layout)

      let layout = Array.isArray(row.layout) ? ([...(row.layout as AnyBlock[])] as AnyBlock[]) : []
      const notes: string[] = []

      if (slug.startsWith('capability/')) {
        const migrated = migrateCapabilityPageLayoutFull(slug, layout, dyn)
        layout = migrated.layout
        notes.push(...migrated.notes)
      } else {
        const migrated = migrateInnerPageLayout(slug, layout, dyn)
        layout = migrated.layout
        notes.push(...migrated.notes)
      }

      const residual = convertRemainingEmbeds(layout, dyn)
      layout = residual.layout
      if (residual.converted) notes.push(`residual:${residual.converted}`)

      layout = sanitizeLayoutForSave(layout)
      const embedsAfter = countEmbeds(layout)
      const afterWords = visibleWordsFromLayout(layout)
      const changed = embedsBefore > 0 || JSON.stringify(layout) !== JSON.stringify(row.layout)

      retention.push({
        slug,
        before: beforeWords,
        after: afterWords,
        embedsBefore,
        embedsAfter,
        notes: notes.filter((n) => !n.startsWith('hint:')).join('|') || 'none',
      })

      if (!changed) continue
      updated += 1
      const pct = beforeWords ? Math.round((afterWords / beforeWords) * 100) : 100
      console.log(
        `${apply ? '[apply]' : '[dry-run]'} ${slug} embeds ${embedsBefore}→${embedsAfter} words ${beforeWords}→${afterWords} (${pct}%) [${notes.filter((n) => !n.startsWith('hint:')).join(', ') || 'layout'}]`,
      )

      if (!apply) continue

      const dynPatch: AnyBlock = { ...dyn }
      if (slug.startsWith('capability/') || slug.startsWith('technology/') || slug.startsWith('aws/')) {
        dynPatch.approachUseCmsContent = true
        dynPatch.industryFocusUseCmsContent = true
        dynPatch.clientImpactEnabled = false
        dynPatch.knowledgeHubEnabled = false
      }

      await payload.update({
        collection: 'pages',
        id: row.id as never,
        data: {
          layout,
          dynamicSections: dynPatch,
        } as never,
        overrideAccess: true,
        context: { disableHooks: true },
      })
    }

    hasMore = Boolean(result.hasNextPage)
    page += 1
  }

  return { updated, retention }
}

async function convertHome(payload: any) {
  const { getDefaultHomeStructuredLayout } = await import('@/lib/homeBlockDefaults')
  const current = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const keep = current as Record<string, unknown>
  const beforeEmbeds = countEmbeds(keep.layout)
  const beforeWords = visibleWordsFromLayout(keep.layout)
  const layout = getDefaultHomeStructuredLayout()
  const afterWords = visibleWordsFromLayout(layout)

  console.log(
    `${apply ? '[apply]' : '[dry-run]'} homePage embeds ${beforeEmbeds}→0 words ${beforeWords}→${afterWords} (structured defaults)`,
  )

  if (apply) {
    await payload.updateGlobal({
      slug: 'homePage',
      data: {
        title: keep.title || 'Home',
        uniqueIpTitle: keep.uniqueIpTitle,
        uniqueIpLead: keep.uniqueIpLead,
        uniqueIpAccelerators: keep.uniqueIpAccelerators,
        layout,
      } as never,
      overrideAccess: true,
      context: { disableHooks: true },
    })
  }

  return { beforeEmbeds, beforeWords, afterWords }
}

async function main() {
  // Dynamic import AFTER forcing DATABASE_URL from .env (ESM hoists static imports).
  const { getPayloadClient } = await import('./legacyMigrationUtils')
  const payload = await getPayloadClient()
  console.log(`[convert-html] ${apply ? 'APPLY' : 'DRY-RUN'} DB=${process.env.DATABASE_URL}\n`)

  const pages = await convertPages(payload)
  const home = await convertHome(payload)

  const ratios = pages.retention
    .filter((r) => r.embedsBefore > 0 && r.before > 0)
    .map((r) => r.after / r.before)
    .sort((a, b) => a - b)
  const median = ratios.length ? ratios[Math.floor(ratios.length / 2)] : 1
  const low = pages.retention.filter((r) => r.embedsBefore > 0 && r.before > 0 && r.after / r.before < 0.7)

  const outDir = join(process.cwd(), 'docs', 'migration-output')
  mkdirSync(outDir, { recursive: true })
  const reportPath = join(outDir, 'html-to-components-retention.json')
  writeFileSync(
    reportPath,
    JSON.stringify(
      {
        apply,
        db: process.env.DATABASE_URL,
        generatedAt: new Date().toISOString(),
        pagesUpdated: pages.updated,
        medianRetention: median,
        lowRetentionPages: low.map((r) => ({
          slug: r.slug,
          pct: Math.round((r.after / r.before) * 100),
          before: r.before,
          after: r.after,
        })),
        home,
        pages: pages.retention,
      },
      null,
      2,
    ),
    'utf8',
  )

  console.log(`\nPages touched: ${pages.updated}`)
  console.log(`Median retention (pages with embeds): ${(median * 100).toFixed(1)}%`)
  console.log(`Pages under 70%: ${low.length}`)
  console.log(`Report: ${reportPath}`)

  if (apply) {
    let remaining = 0
    let p = 1
    let more = true
    while (more) {
      const result = await payload.find({ collection: 'pages', limit: 50, page: p, depth: 0 })
      for (const doc of result.docs) {
        remaining += countEmbeds((doc as AnyBlock).layout)
      }
      more = Boolean(result.hasNextPage)
      p += 1
    }
    const homeDoc = await payload.findGlobal({ slug: 'homePage', depth: 0 })
    const homeRemaining = countEmbeds((homeDoc as AnyBlock).layout)
    console.log(`\nVERIFY page htmlEmbeds remaining: ${remaining}`)
    console.log(`VERIFY home htmlEmbeds remaining: ${homeRemaining}`)
    if (remaining > 0 || homeRemaining > 0) {
      console.error('[convert-html] FAILED zero-embed gate')
      process.exit(1)
    }
    if (median < 0.85) {
      console.warn(`[convert-html] WARN median retention ${(median * 100).toFixed(1)}% < 85% — review report`)
    }
  }

  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
