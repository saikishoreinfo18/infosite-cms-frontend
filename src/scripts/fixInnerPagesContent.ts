import { buildServiceDetailHtmlBlocks } from '@/seed/serviceReferenceContent'

import { getPayloadClient } from './legacyMigrationUtils'

type PageDoc = {
  id: number | string
  slug?: string | null
  title?: string | null
  layout?: Array<Record<string, unknown>> | null
  mainContent?: unknown
}

const CAPABILITY_TO_SERVICE: Record<string, string> = {
  'ai-and-ml-services': 'ai-machine-learning',
  'business-intelligence': 'business-intelligence',
  'cloud-native': 'cloud-native-engineering',
  'data-engineering-analytics': 'data-engineering',
  'generative-ai': 'ai-machine-learning',
  'cognitive-ai': 'ai-machine-learning',
  cybersecurity: 'cyber-security',
  'mobility-services': 'mobility-services',
  'quality-engineering': 'quality-engineering',
  salesforce: 'salesforce-consulting',
}

function stripLegacyRouteText(html: string): string {
  return html
    .replace(/<p>\s*<a[^>]*>\s*Legacy route:\s*[^<]+<\/a>\s*<\/p>/gi, '')
    .replace(/<a[^>]*>\s*Legacy route:\s*[^<]+<\/a>/gi, '')
    .replace(/Legacy route:\s*\/[^\s<"]+/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function sanitizeLayout(layout: Array<Record<string, unknown>>): {
  changed: boolean
  layout: Array<Record<string, unknown>>
} {
  let changed = false
  const next = layout.map((block) => {
    if (block.blockType !== 'htmlEmbed') return block
    const html = typeof block.html === 'string' ? block.html : ''
    if (!html) return block
    const cleaned = stripLegacyRouteText(html)
    if (cleaned !== html) {
      changed = true
      return { ...block, html: cleaned }
    }
    return block
  })
  return { changed, layout: next }
}

function shouldUpgradeCapabilityPage(page: PageDoc): boolean {
  const slug = (page.slug || '').trim()
  if (!slug.startsWith('capability/')) return false
  const layout = Array.isArray(page.layout) ? page.layout : []
  const htmlBlocks = layout.filter((b) => b.blockType === 'htmlEmbed')
  if (!htmlBlocks.length) return false
  const totalHtmlChars = htmlBlocks.reduce((sum, b) => sum + String(b.html || '').length, 0)
  return totalHtmlChars < 1200
}

function upgradeCapabilityLayout(page: PageDoc): Array<Record<string, unknown>> | null {
  const slug = (page.slug || '').trim()
  const routeSlug = slug.slice('capability/'.length)
  const serviceSlug = CAPABILITY_TO_SERVICE[routeSlug]
  if (!serviceSlug) return null

  const detailBlocks = buildServiceDetailHtmlBlocks(serviceSlug, { capabilityRouteSlug: routeSlug })
  if (!detailBlocks?.length) return null

  const existingHero =
    (Array.isArray(page.layout) ? page.layout : []).find((b) => b.blockType === 'hero') || null
  const hero =
    existingHero ||
    ({
      blockType: 'hero',
      eyebrow: 'CAPABILITY',
      title: page.title || routeSlug.replace(/-/g, ' '),
      subtitle: '',
      backgroundType: 'image',
      backgroundImageUrl: '/generic-banner.jpg',
    } as Record<string, unknown>)

  return [hero, ...detailBlocks]
}

async function run() {
  const payload = await getPayloadClient()
  const pages = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })

  let updated = 0
  for (const page of pages.docs as unknown as PageDoc[]) {
    const originalLayout = Array.isArray(page.layout) ? page.layout : []
    const { changed: layoutSanitizedChanged, layout: sanitizedLayout } = sanitizeLayout(originalLayout)

    let layout = sanitizedLayout
    let changed = layoutSanitizedChanged

    if (shouldUpgradeCapabilityPage({ ...page, layout })) {
      const upgraded = upgradeCapabilityLayout({ ...page, layout })
      if (upgraded) {
        layout = upgraded
        changed = true
      }
    }

    const hasLayout = Array.isArray(layout) && layout.length > 0
    const shouldDropMainContent = hasLayout && page.mainContent != null
    if (shouldDropMainContent) changed = true

    if (!changed) continue

    await payload.update({
      collection: 'pages',
      id: page.id as never,
      data: {
        layout,
        mainContent: shouldDropMainContent ? null : (page.mainContent as never),
      } as never,
    })
    updated += 1
    console.log(`[inner-pages-fix] updated ${page.slug}`)
  }

  console.log(`[inner-pages-fix] complete. Updated ${updated} pages.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[inner-pages-fix] failed', error)
    process.exit(1)
  })
