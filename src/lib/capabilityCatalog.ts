import { servicesSeed } from '@/seed/legacy-content'

/**
 * Maps capability route slug → reference service slug used by `buildCapabilityApproachV2SectionHtml`
 * (seed HTML builders in `serviceReferenceContent.ts`, not a CMS collection).
 */
export const CAPABILITY_ROUTE_TO_SERVICE: Record<string, string> = {
  'ai-and-ml-services': 'ai-machine-learning',
  'business-intelligence': 'business-intelligence',
  'cloud-migration-services': 'cloud-native-engineering',
  'cloud-native': 'cloud-native-engineering',
  'cognitive-ai': 'ai-machine-learning',
  cybersecurity: 'cyber-security',
  'data-engineering-analytics': 'data-engineering',
  'embedded-system': 'mobility-services',
  gcc: 'gcc',
  'generative-ai': 'ai-machine-learning',
  'managed-service-providers': 'cloud-native-engineering',
  'mobility-services': 'mobility-services',
  'quality-engineering': 'quality-engineering',
  salesforce: 'salesforce-consulting',
  'technical-writing': 'quality-engineering',
  xops: 'cloud-native-engineering',
}

export const CAPABILITY_LIST_ORDER = [
  'ai-and-ml-services',
  'data-engineering-analytics',
  'xops',
  'cloud-native',
  'cloud-migration-services',
  'managed-service-providers',
  'cybersecurity',
  'gcc',
  'business-intelligence',
  'salesforce',
  'quality-engineering',
  'mobility-services',
  'embedded-system',
  'technical-writing',
  'generative-ai',
  'cognitive-ai',
] as const

export type CapabilityRouteSlug = (typeof CAPABILITY_LIST_ORDER)[number]
export type CapabilityPageSlug = `capability/${CapabilityRouteSlug}`

const CAPABILITY_PAGE_SLUG_SET = new Set<CapabilityPageSlug>(
  CAPABILITY_LIST_ORDER.map((routeSlug) => `capability/${routeSlug}` as CapabilityPageSlug),
)

export function isCapabilityPageSlug(pageSlug: string): pageSlug is CapabilityPageSlug {
  return CAPABILITY_PAGE_SLUG_SET.has(pageSlug as CapabilityPageSlug)
}

const serviceExcerptBySlug = new Map(
  servicesSeed.map((s) => [s.slug, String(s.excerpt || '').trim()] as const),
)

/** Card blurbs for `/capabilities` (sourced from former `services` collection seed data). */
export const CAPABILITY_CARD_EXCERPTS: Record<string, string> = Object.fromEntries(
  Object.entries(CAPABILITY_ROUTE_TO_SERVICE)
    .map(([routeSlug, serviceSlug]) => {
      const excerpt = serviceExcerptBySlug.get(serviceSlug)
      return excerpt ? ([routeSlug, excerpt] as const) : null
    })
    .filter((entry): entry is readonly [string, string] => Boolean(entry)),
)

export function isBackupCapabilitySlug(pageSlug: string): boolean {
  const route = pageSlug.startsWith('capability/') ? pageSlug.slice('capability/'.length) : pageSlug
  return /-v(2|3)$/.test(route)
}

export function isCapabilityPageSlug(pageSlug: string): boolean {
  return pageSlug.startsWith('capability/') && !isBackupCapabilitySlug(pageSlug)
}

export function capabilityRouteSlug(pageSlug: string): string {
  return pageSlug.startsWith('capability/') ? pageSlug.slice('capability/'.length) : pageSlug
}

type LayoutBlock = { blockType?: string; subtitle?: string | null }

export function descriptionFromPage(doc: {
  seo?: { description?: string | null } | null
  layout?: LayoutBlock[] | null
}): string {
  const seoDesc = String(doc.seo?.description || '').trim()
  if (seoDesc) return seoDesc
  const layout = Array.isArray(doc.layout) ? doc.layout : []
  const hero = layout.find((b) => b?.blockType === 'hero')
  const heroSub = String(hero?.subtitle || '').trim()
  if (heroSub) return heroSub
  return ''
}

export function capabilityCardExcerpt(pageSlug: string, doc?: Parameters<typeof descriptionFromPage>[0]): string {
  const fromPage = doc ? descriptionFromPage(doc) : ''
  if (fromPage) return fromPage.slice(0, 280)
  const routeSlug = capabilityRouteSlug(pageSlug)
  const seeded = CAPABILITY_CARD_EXCERPTS[routeSlug]
  if (seeded) return seeded.slice(0, 280)
  return 'Outcome-led engineering and delivery aligned to your enterprise goals.'
}
