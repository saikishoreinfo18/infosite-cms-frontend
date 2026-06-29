import {
  buildCapabilitiesPortfolioHtml,
  capabilitiesPortfolioPlaceholderHtml,
  fetchCapabilityPortfolioItems,
  layoutHasPortfolioMarker,
} from '@/lib/capabilitiesPortfolio'

type AnyDoc = Record<string, unknown>

function isHtmlEmbed(block: unknown): block is Record<string, unknown> & { blockType: 'htmlEmbed'; html?: string } {
  return Boolean(block && typeof block === 'object' && (block as AnyDoc).blockType === 'htmlEmbed')
}

export async function withDynamicCapabilitiesPortfolio(page: AnyDoc, payload: any): Promise<AnyDoc> {
  const slug = String(page.slug || '').replace(/^\/+/, '')
  if (slug !== 'capabilities') return page

  const cfg = (page.dynamicSections || {}) as AnyDoc
  if (cfg.capabilitiesPortfolioMode === 'manual') return page

  const layout = Array.isArray(page.layout) ? [...(page.layout as AnyDoc[])] : []
  const items = await fetchCapabilityPortfolioItems(payload)
  const portfolioHtml = buildCapabilitiesPortfolioHtml(items)

  const portfolioIndex = layout.findIndex((block) => {
    if (!isHtmlEmbed(block)) return false
    const html = String(block.html || '')
    return (
      html.includes('data-capabilities-portfolio') ||
      html.includes('CAPABILITIES_PORTFOLIO') ||
      String(block.label || block.blockName || '')
        .toLowerCase()
        .includes('capability portfolio')
    )
  })

  if (portfolioIndex >= 0) {
    layout[portfolioIndex] = { ...layout[portfolioIndex], html: portfolioHtml }
    return { ...page, layout }
  }

  const heroIndex = layout.findIndex((block) => (block as AnyDoc)?.blockType === 'hero')
  const portfolioBlock = {
    blockType: 'htmlEmbed',
    label: 'Capability portfolio',
    blockName: 'Capability portfolio',
    fullBleed: true,
    html: portfolioHtml,
  }

  if (heroIndex >= 0) {
    layout.splice(heroIndex + 1, 0, portfolioBlock)
  } else {
    layout.push(portfolioBlock)
  }

  return { ...page, layout }
}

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
      blockType: 'htmlEmbed',
      label: 'Capability portfolio',
      blockName: 'Capability portfolio',
      fullBleed: true,
      html: capabilitiesPortfolioPlaceholderHtml(),
    },
  ]
}

export function ensureCapabilitiesPortfolioPlaceholder(page: AnyDoc): AnyDoc {
  const layout = Array.isArray(page.layout) ? [...(page.layout as AnyDoc[])] : []
  if (layout.length === 0) {
    return { ...page, layout: defaultCapabilitiesLayoutBlocks() }
  }
  if (layoutHasPortfolioMarker(layout)) return page

  const heroIndex = layout.findIndex((block) => (block as AnyDoc)?.blockType === 'hero')
  layout.splice(heroIndex >= 0 ? heroIndex + 1 : layout.length, 0, {
    blockType: 'htmlEmbed',
    label: 'Capability portfolio',
    blockName: 'Capability portfolio',
    fullBleed: true,
    html: capabilitiesPortfolioPlaceholderHtml(),
  })
  return { ...page, layout }
}
