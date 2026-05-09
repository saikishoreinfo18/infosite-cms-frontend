/**
 * Creates or updates `/capability/ai-and-ml-services-v2` from the live AI/ML capability page,
 * inserting the Our Approach HTML embed (rail + panel v2, data from ai-machine-learning reference) after the hero and turning off the
 * dynamic Client Impact block (the embed already includes case studies).
 *
 * From repo root `payload-site`: `pnpm exec tsx src/scripts/ensureAiMlServicesV2Page.ts`
 */
import { buildAiMlApproachV2SectionHtml } from '@/seed/serviceReferenceContent'

import { getPayloadClient } from './legacyMigrationUtils'

const SOURCE_SLUG = 'capability/ai-and-ml-services'
const TARGET_SLUG = 'capability/ai-and-ml-services-v2'

const COPY_FIELDS = [
  'title',
  'pageType',
  'seo',
  'jsonLd',
  'mainContent',
  'layout',
  'dynamicSections',
  'legacySourcePath',
] as const

/** Remove block/sub-block `id` keys so Payload can insert new rows (avoids UNIQUE on block ids). */
function stripPayloadIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripPayloadIds)
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    const next: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'id') continue
      next[k] = stripPayloadIds(v)
    }
    return next
  }
  return value
}

function pickPageClone(source: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const key of COPY_FIELDS) {
    if (source[key] !== undefined) out[key] = source[key]
  }
  return out
}

/** Drop legacy duplicate Our Approach (timeline) + Client Success case strip from cloned layout. */
function stripLegacyDuplicateBlocksForV2(layout: unknown[]): unknown[] {
  return layout.filter((raw) => {
    const b = raw as { blockType?: string; html?: string; label?: string; blockName?: string }
    if (b.blockType !== 'htmlEmbed') return true
    const html = String(b.html || '')
    const label = String(b.label || b.blockName || '')
    if (html.includes('sd-approach-v2')) return true
    if (label === 'Capability navigator') return false
    if (html.includes('sd-case-section') || html.includes('Client Success')) return false
    if (html.includes('sd-timeline') && html.includes('sd-capabilities')) return false
    return true
  })
}

async function main() {
  const payload = await getPayloadClient()
  const html = buildAiMlApproachV2SectionHtml()
  if (!html) {
    console.error('buildAiMlApproachV2SectionHtml() returned empty (missing ai-machine-learning config).')
    process.exit(1)
  }

  const srcRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: SOURCE_SLUG } },
    limit: 1,
    depth: 0,
  })
  const source = srcRes.docs[0] as unknown as Record<string, unknown> | undefined
  if (!source) {
    console.error('Source page not found:', SOURCE_SLUG)
    process.exit(1)
  }

  const layout = Array.isArray(source.layout)
    ? stripLegacyDuplicateBlocksForV2([...source.layout])
    : []
  const heroIdx = layout.findIndex((b) => (b as { blockType?: string })?.blockType === 'hero')
  if (heroIdx >= 0) {
    /** Force the v2 hero to the new image background (generic banner) — overrides any legacy backgroundVideo carried in from the source page. */
    const heroAny = layout[heroIdx] as Record<string, unknown>
    layout[heroIdx] = {
      ...heroAny,
      backgroundType: 'image',
      backgroundImageUrl: '/generic-banner.jpg',
      backgroundVideo: null,
      backgroundVideoFile: null,
    }
  }
  const embed = {
    blockType: 'htmlEmbed' as const,
    label: 'Our Approach',
    blockName: 'Our Approach',
    html,
    fullBleed: true,
  }
  if (heroIdx >= 0) layout.splice(heroIdx + 1, 0, embed)
  else layout.unshift(embed)

  const layoutForWrite = stripPayloadIds(layout) as typeof layout

  const dynamicSections = {
    ...(typeof source.dynamicSections === 'object' && source.dynamicSections !== null
      ? (source.dynamicSections as Record<string, unknown>)
      : {}),
    clientImpactEnabled: false,
  }

  const base = pickPageClone(source)
  const title = String(source.title || 'AI & ML')
  const data = { ...base, slug: TARGET_SLUG, title, layout: layoutForWrite, dynamicSections }

  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: TARGET_SLUG } },
    limit: 1,
    depth: 0,
  })

  if (existing.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: existing.docs[0].id as never,
      data: data as never,
    })
    console.log('Updated page', TARGET_SLUG)
  } else {
    await payload.create({
      collection: 'pages',
      data: data as never,
    })
    console.log('Created page', TARGET_SLUG)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
