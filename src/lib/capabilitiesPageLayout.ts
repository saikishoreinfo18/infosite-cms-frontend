import { capabilityLegacyImagePath, fetchCapabilityPortfolioItems } from '@/lib/capabilitiesPortfolio'

type AnyDoc = Record<string, unknown>

/** Default /capabilities layout: hero + static capability portfolio block (CMS-editable). */
export function defaultCapabilitiesLayoutBlocks() {
  return [
    {
      blockType: 'hero',
      overlay: 'v5',
      eyebrow: 'CAPABILITIES',
      title: 'Enterprise-Grade',
      highlight: 'Capabilities',
      titleIsHtml: false,
      heroTitleClass: 'inner-hero-title',
      subtitle:
        'Explore our engineering capabilities across AI, cloud, data, platform modernization, and managed delivery.',
      backgroundType: 'image',
      backgroundImageUrl: '/generic-banner.jpg',
      breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Capabilities' }],
      ctas: [
        { label: 'Start a Conversation', href: '#contact', variant: 'v5-primary' },
        { label: 'Explore Case Studies', href: '/case-studies', variant: 'v5-outline' },
      ],
    },
    {
      blockType: 'capabilityPortfolio',
      eyebrow: 'What we do',
      title: 'Capability portfolio',
      cards: [],
    },
  ]
}

export function layoutHasCapabilityPortfolioBlock(layout: unknown): boolean {
  if (!Array.isArray(layout)) return false
  return layout.some((block) => block && typeof block === 'object' && (block as AnyDoc).blockType === 'capabilityPortfolio')
}

export function isLegacyPortfolioHtmlEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyDoc
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '').toLowerCase()
  return (
    html.includes('data-capabilities-portfolio') ||
    html.includes('data-capability-portfolio') ||
    html.includes('CAPABILITIES_PORTFOLIO') ||
    label.includes('capability portfolio')
  )
}

/** Build capabilityPortfolio block cards from current capability/* pages (one-time seed). */
export async function buildCapabilityPortfolioBlockFromPages(payload: unknown) {
  const items = await fetchCapabilityPortfolioItems(payload)
  return {
    blockType: 'capabilityPortfolio' as const,
    eyebrow: 'What we do',
    title: 'Capability portfolio',
    cards: items.map((item) => ({
      title: item.title,
      excerpt: item.excerpt,
      href: item.href,
      legacyImageUrl: capabilityLegacyImagePath(item.slug),
    })),
  }
}

/** Replace legacy htmlEmbed portfolio marker with capabilityPortfolio block. */
export function migrateLayoutToCapabilityPortfolioBlock(
  layout: unknown[],
  portfolioBlock: AnyDoc,
): AnyDoc[] {
  const next: AnyDoc[] = []
  let inserted = false

  for (const block of layout) {
    if (isLegacyPortfolioHtmlEmbed(block)) {
      if (!inserted) {
        next.push(portfolioBlock)
        inserted = true
      }
      continue
    }
    next.push(block as AnyDoc)
  }

  if (!inserted) {
    const heroIndex = next.findIndex((b) => b?.blockType === 'hero')
    if (heroIndex >= 0) next.splice(heroIndex + 1, 0, portfolioBlock)
    else next.push(portfolioBlock)
  }

  return next
}

export function ensureCapabilitiesPortfolioBlock(page: AnyDoc): AnyDoc {
  const layout = Array.isArray(page.layout) ? [...(page.layout as AnyDoc[])] : []
  if (layout.length === 0) {
    return { ...page, layout: defaultCapabilitiesLayoutBlocks() }
  }
  if (layoutHasCapabilityPortfolioBlock(layout)) return page

  const heroIndex = layout.findIndex((block) => block?.blockType === 'hero')
  const portfolioBlock = {
    blockType: 'capabilityPortfolio',
    eyebrow: 'What we do',
    title: 'Capability portfolio',
    cards: [],
  }
  layout.splice(heroIndex >= 0 ? heroIndex + 1 : layout.length, 0, portfolioBlock)
  return { ...page, layout }
}
