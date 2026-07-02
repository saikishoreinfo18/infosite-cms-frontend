/**
 * Layout block registry — used by migration scripts, audit tooling, and /layout-components.
 *
 * Scope: Pages collection + Home Page global only.
 * Blogs, case studies, and whitepapers use their own collections (not layout blocks).
 */

export type LayoutBlockScope = 'pages' | 'home' | 'both'

export type LayoutBlockStatus = 'stable' | 'beta' | 'legacy' | 'planned'

export type LayoutBlockMeta = {
  slug: string
  label: string
  description: string
  scope: LayoutBlockScope
  status: LayoutBlockStatus
  /** Legacy HTML fingerprint(s) this block replaces when migrating */
  legacyFingerprints?: string[]
  /** Max recommended per page (dedupe guard) */
  maxPerPage?: number
}

export const LAYOUT_BLOCK_REGISTRY: LayoutBlockMeta[] = [
  {
    slug: 'hero',
    label: 'Hero',
    description: 'Inner-page or homepage hero with video/image background, breadcrumbs, and CTAs.',
    scope: 'both',
    status: 'stable',
  },
  {
    slug: 'trustedByMarquee',
    label: 'Trusted by marquee',
    description: 'Logo strip below hero (often paired immediately after a hero block).',
    scope: 'both',
    status: 'stable',
    maxPerPage: 1,
  },
  {
    slug: 'aiSearchStrip',
    label: 'AI search strip',
    description: 'Dark/light prompt strip for site AI search (respects site settings toggle).',
    scope: 'home',
    status: 'stable',
    maxPerPage: 1,
  },
  {
    slug: 'metricsBar',
    label: 'Impact metrics bar',
    description: 'Four-up KPI metrics row (sd-metrics-bar). Common on capability pages.',
    scope: 'pages',
    status: 'beta',
    legacyFingerprints: ['sd-metrics-bar', 'Impact metrics'],
    maxPerPage: 1,
  },
  {
    slug: 'caseStudiesRow',
    label: 'Case studies row',
    description: 'Client impact / case study cards (sd-cases-section). Replaces dynamic Client Impact HTML.',
    scope: 'pages',
    status: 'beta',
    legacyFingerprints: ['sd-cases-section', 'sd-case-section', 'Client Impact', 'Case studies'],
    maxPerPage: 1,
  },
  {
    slug: 'industryFocus',
    label: 'Industry focus',
    description: 'Industry tab grid with detail panel. Replaces dynamic Industry Focus HTML.',
    scope: 'pages',
    status: 'beta',
    legacyFingerprints: ['sd-industries-section', 'Industry Focus'],
    maxPerPage: 1,
  },
  {
    slug: 'knowledgeHub',
    label: 'Knowledge hub',
    description: 'Blog/insight cards row. Replaces dynamic Knowledge Hub HTML.',
    scope: 'pages',
    status: 'beta',
    legacyFingerprints: ['sd-insights-section', 'Knowledge Hub'],
    maxPerPage: 1,
  },
  {
    slug: 'capabilityPortfolio',
    label: 'Capability portfolio',
    description: 'Parallax capability cards for /capabilities.',
    scope: 'pages',
    status: 'stable',
    legacyFingerprints: ['data-capability-portfolio', 'CAPABILITIES_PORTFOLIO'],
    maxPerPage: 1,
  },
  {
    slug: 'cardGrid',
    label: 'Card grid',
    description: 'Eyebrow, title, and repeatable cards — industries, technology, products.',
    scope: 'both',
    status: 'stable',
  },
  {
    slug: 'faq',
    label: 'FAQ',
    description: 'Question and answer pairs.',
    scope: 'both',
    status: 'stable',
    legacyFingerprints: ['article-faq-accordion', 'sdFaqAccordion'],
  },
  {
    slug: 'testimonialRow',
    label: 'Testimonials',
    description: 'Client quote cards with name, role, and optional logo.',
    scope: 'both',
    status: 'stable',
  },
  {
    slug: 'logoGrid',
    label: 'Logo grid',
    description: 'Partner or technology logos with optional links.',
    scope: 'both',
    status: 'stable',
  },
  {
    slug: 'ctaSection',
    label: 'CTA section',
    description: 'Call-to-action band with primary and secondary links.',
    scope: 'both',
    status: 'stable',
  },
  {
    slug: 'tabbedServices',
    label: 'Tabbed services',
    description: 'Service tabs with title and body copy.',
    scope: 'pages',
    status: 'stable',
  },
  {
    slug: 'richText',
    label: 'Rich text',
    description: 'Lexical rich text section (prefer over HTML for prose).',
    scope: 'both',
    status: 'stable',
  },
  {
    slug: 'htmlEmbed',
    label: 'HTML embed (legacy)',
    description: 'Raw HTML via CKEditor — deprecated; use structured blocks instead.',
    scope: 'both',
    status: 'legacy',
  },
  {
    slug: 'approachV2',
    label: 'Our Approach v2',
    description: 'Rail + panel capability approach section with outcome snapshot per step.',
    scope: 'pages',
    status: 'beta',
    legacyFingerprints: ['sd-approach-v2', 'Our Approach', 'Capability navigator'],
    maxPerPage: 1,
  },
  {
    slug: 'homeHero',
    label: 'Home hero',
    description: 'Figma homepage video hero with trusted-by logo marquee (hero-banner-new).',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['hero-banner-new', 'HERO BANNER'],
    maxPerPage: 1,
  },
  {
    slug: 'homeAiSearch',
    label: 'Home AI search strip',
    description:
      'Dark gradient AI search strip (figma-search-strip). Reuses AiSearchStrip component with variant=home.',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['figma-search-strip', 'AI SEARCH'],
    maxPerPage: 1,
  },
  {
    slug: 'homeUniqueIp',
    label: 'Home Unique IP',
    description: 'Tabbed IP accelerators showcase (#unique-ip).',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['id="unique-ip"', 'UNIQUE IP'],
    maxPerPage: 1,
  },
  {
    slug: 'homeImpactResources',
    label: 'Home impact & resources',
    description: 'Impact That Matters four-card grid inside glass wrap.',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['impact-section', 'Impact That Matters'],
    maxPerPage: 1,
  },
  {
    slug: 'homePartnerShowcase',
    label: 'Home partners',
    description: 'Partner logo grid with CTA (partner_block).',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['partner_block', 'Partners'],
    maxPerPage: 1,
  },
  {
    slug: 'homeIndustriesShowcase',
    label: 'Home industries',
    description: 'Two-column industries list (industries-section).',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['industries-section', 'Industries'],
    maxPerPage: 1,
  },
  {
    slug: 'homeInsightsStrip',
    label: 'Home insights strip',
    description: 'Latest insights & resources blog/whitepaper cards.',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['data-home-insights-section', 'Latest Insights'],
    maxPerPage: 1,
  },
  {
    slug: 'homeTestimonials',
    label: 'Home testimonials',
    description: 'Horizontal testimonial quote track.',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['testimonials-section', 'TESTIMONIALS'],
    maxPerPage: 1,
  },
  {
    slug: 'homeJoinTeam',
    label: 'Home join team',
    description: 'Careers CTA with stat cards.',
    scope: 'home',
    status: 'beta',
    legacyFingerprints: ['JOIN OUR TEAM', 'join-team-stat-card'],
    maxPerPage: 1,
  },
]

export const LAYOUT_BLOCK_SCOPE_NOTE =
  'Layout blocks apply to Pages and Home Page (Globals) only. Blog posts, case studies, and whitepapers are edited in their own admin collections.'

type AnyBlock = Record<string, unknown>

export function layoutHasBlockType(layout: unknown, blockType: string): boolean {
  if (!Array.isArray(layout)) return false
  return layout.some((b) => b && typeof b === 'object' && (b as AnyBlock).blockType === blockType)
}

export function countBlocksByType(layout: unknown, blockType: string): number {
  if (!Array.isArray(layout)) return 0
  return layout.filter((b) => b && typeof b === 'object' && (b as AnyBlock).blockType === blockType).length
}

export function getBlockMeta(slug: string): LayoutBlockMeta | undefined {
  return LAYOUT_BLOCK_REGISTRY.find((b) => b.slug === slug)
}

export function suggestBlockTypeFromHtml(html: string, label = ''): string | null {
  const hay = `${label}\n${html}`.toLowerCase()
  for (const meta of LAYOUT_BLOCK_REGISTRY) {
    if (meta.status === 'legacy' || meta.status === 'planned') continue
    for (const fp of meta.legacyFingerprints || []) {
      if (hay.includes(fp.toLowerCase())) return meta.slug
    }
  }
  if (hay.includes('sd-approach-v2')) return 'approachV2'
  if (hay.includes('sd-timeline') || hay.includes('capability navigator')) return 'serviceNavigator'
  if (hay.includes('hero-banner-new')) return 'homeHero'
  if (hay.includes('figma-search-strip')) return 'homeAiSearch'
  if (hay.includes('id="unique-ip"')) return 'homeUniqueIp'
  return null
}

export function fingerprintHtmlEmbed(html: string, label = ''): string {
  const classes = [...html.matchAll(/class="([^"]+)"/g)].map((m) => m[1])
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
  const parts = [label.trim(), ...ids.slice(0, 2), ...classes.slice(0, 3)].filter(Boolean)
  return parts.join(' | ') || 'unknown'
}
