/**
 * QA rendering fixes — CMS flags + HTML normalization (no full layout re-import).
 */
import { capabilitiesPortfolioPlaceholderHtml } from '@/lib/capabilitiesPortfolio'
import { getPayloadClient } from '@/lib/payload'

type Block = Record<string, unknown>

const LOCATION_INDUSTRY_CMS_SLUGS = [
  'in/chennai',
  'us/detroit',
  'us/detroit/ai-and-ml-services',
  'us/detroit/azure-services',
  'us/detroit/databricks-services',
  'us/detroit/gcp-services',
] as const

const METRICS_SLUG_PREFIXES = ['technology/', 'capability/', 'aws/services/', 'aws/sdp/', 'us/detroit/'] as const

function normalizeEmbedHtml(html: string): string {
  let next = html
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/class="\s*sd-metric-key/g, 'class="sd-metric-key')
    .replace(/dbl-metric-label/g, 'sd-metric-key')

  if (next !== html) return next
  return html
}

function patchLayoutBlocks(layout: unknown): { layout: Block[] | undefined; changed: boolean } {
  if (!Array.isArray(layout)) return { layout: undefined, changed: false }
  let changed = false
  const next = layout.map((block) => {
    if (!block || typeof block !== 'object') return block as Block
    const b = { ...(block as Block) }
    if (b.blockType === 'htmlEmbed' && typeof b.html === 'string') {
      const patched = normalizeEmbedHtml(b.html)
      if (patched !== b.html) {
        b.html = patched
        changed = true
      }
    }
    return b
  })
  return { layout: next, changed }
}

function slugNeedsMetricsPatch(slug: string): boolean {
  return METRICS_SLUG_PREFIXES.some((prefix) => slug.startsWith(prefix)) || slug === 'us/detroit' || slug === 'in/chennai'
}

function layoutHasApproachV2(layout: unknown): boolean {
  if (!Array.isArray(layout)) return false
  return layout.some((block) => {
    if (!block || typeof block !== 'object') return false
    const html = String((block as Block).html || '')
    return html.includes('sd-approach-v2') || html.includes('sd-approach-v2-inner-tabs')
  })
}

async function run() {
  const payload = await getPayloadClient()
  let industryUpdated = 0
  let approachUpdated = 0
  let layoutUpdated = 0

  for (const slug of LOCATION_INDUSTRY_CMS_SLUGS) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const page = found.docs[0] as Record<string, unknown> | undefined
    if (!page?.id) {
      console.warn(`[qa-fix] page not found: ${slug}`)
      continue
    }

    const existing =
      page.dynamicSections && typeof page.dynamicSections === 'object'
        ? (page.dynamicSections as Record<string, unknown>)
        : {}

    if (existing.industryFocusUseCmsContent === true) {
      console.log(`[qa-fix] ${slug} — industryFocusUseCmsContent already set`)
      continue
    }

    await payload.update({
      collection: 'pages',
      id: page.id as never,
      data: {
        dynamicSections: {
          ...existing,
          industryFocusEnabled: true,
          industryFocusUseCmsContent: true,
        },
      } as never,
      overrideAccess: true,
    })
    industryUpdated += 1
    console.log(`[qa-fix] ${slug} — enabled industryFocusUseCmsContent`)
  }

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
      const slug = String(row.slug || '')

      const existingDyn =
        row.dynamicSections && typeof row.dynamicSections === 'object'
          ? (row.dynamicSections as Record<string, unknown>)
          : {}

      const needsCapabilityIndustry = slug.startsWith('capability/')
      const needsApproachCms = layoutHasApproachV2(row.layout)
      const dynPatch: Record<string, unknown> = {}
      if (needsCapabilityIndustry && existingDyn.industryFocusUseCmsContent !== true) {
        dynPatch.industryFocusEnabled = true
        dynPatch.industryFocusUseCmsContent = true
      }
      if (needsApproachCms && existingDyn.approachUseCmsContent !== true) {
        dynPatch.approachUseCmsContent = true
      }

      if (Object.keys(dynPatch).length) {
        await payload.update({
          collection: 'pages',
          id: row.id as never,
          data: {
            dynamicSections: { ...existingDyn, ...dynPatch },
          } as never,
          overrideAccess: true,
        })
        if (needsCapabilityIndustry) {
          industryUpdated += 1
          console.log(`[qa-fix] ${slug} — enabled industryFocusUseCmsContent`)
        }
        if (needsApproachCms) {
          approachUpdated += 1
          console.log(`[qa-fix] ${slug} — enabled approachUseCmsContent`)
        }
      }

      if (!slugNeedsMetricsPatch(slug)) continue

      const { layout, changed } = patchLayoutBlocks(row.layout)
      if (!changed || !layout) continue

      await payload.update({
        collection: 'pages',
        id: row.id as never,
        data: { layout } as never,
        overrideAccess: true,
      })
      layoutUpdated += 1
      console.log(`[qa-fix] ${slug} — normalized metrics/partner HTML embeds`)
    }

    hasMore = result.hasNextPage
    page += 1
  }

  let portfolioUpdated = 0
  const capPage = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'capabilities' } },
    limit: 1,
    depth: 0,
  })
  const cap = capPage.docs[0] as Record<string, unknown> | undefined
  if (cap?.id && Array.isArray(cap.layout)) {
    const placeholder = capabilitiesPortfolioPlaceholderHtml()
    let changed = false
    const layout = (cap.layout as Block[]).map((block) => {
      if (block?.blockType !== 'htmlEmbed') return block
      const label = String(block.label || block.blockName || '').toLowerCase()
      const html = String(block.html || '')
      const isPortfolio =
        label.includes('capability portfolio') ||
        html.includes('data-capabilities-portfolio') ||
        html.includes('CAPABILITIES_PORTFOLIO')
      if (!isPortfolio) return block
      if (html.length > 280 && html.includes('auto-generated')) return block
      changed = true
      return { ...block, html: placeholder }
    })
    if (changed) {
      await payload.update({
        collection: 'pages',
        id: cap.id as never,
        data: { layout } as never,
        overrideAccess: true,
      })
      portfolioUpdated = 1
      console.log('[qa-fix] capabilities — portfolio placeholder HTML updated for CMS editor')
    }
  }

  console.log(
    `[qa-fix] done — ${industryUpdated} industry flags, ${approachUpdated} approach flags, ${layoutUpdated} layout HTML patches, ${portfolioUpdated} capabilities portfolio`,
  )
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
