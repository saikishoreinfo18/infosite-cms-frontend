/** Home Page global — structured block slugs (Figma index layout).
 *
 * Component reuse policy (do not duplicate page sd-* components):
 * - homeAiSearch → AiSearchStrip variant="home" (page aiSearchStrip uses variant="inner")
 * - homeImpactResources / homeInsightsStrip → auto-hydration shares lib/homeStructuredHydration with legacy HTML path
 * - homeIndustriesShowcase ≠ industryFocus (list vs tab panel — different Figma markup)
 * - homeInsightsStrip ≠ knowledgeHub (featured + 2-up vs sd-insights row)
 * - All home sections use lib/blockMedia + HomeSectionBadge shared primitives
 * - Render via RenderBlocks layoutContext="home" (not a second renderer)
 */
export const HOME_STRUCTURED_BLOCK_SLUGS = [
  'homeHero',
  'homeAiSearch',
  'homeUniqueIp',
  'homeImpactResources',
  'homePartnerShowcase',
  'homeIndustriesShowcase',
  'homeInsightsStrip',
  'homeTestimonials',
  'homeJoinTeam',
] as const

export type HomeStructuredBlockSlug = (typeof HOME_STRUCTURED_BLOCK_SLUGS)[number]

/** Blocks rendered inside `.sections-glass-wrap`. */
export const HOME_GLASS_BLOCK_SLUGS = new Set<string>([
  'homeImpactResources',
  'homePartnerShowcase',
  'homeIndustriesShowcase',
  'homeInsightsStrip',
  'homeTestimonials',
  'homeJoinTeam',
])

export function isHomeGlassBlock(blockType: string | undefined): boolean {
  return Boolean(blockType && HOME_GLASS_BLOCK_SLUGS.has(blockType))
}

export function layoutHasHomeStructuredBlock(layout: unknown): boolean {
  if (!Array.isArray(layout)) return false
  return layout.some(
    (b) =>
      b &&
      typeof b === 'object' &&
      HOME_STRUCTURED_BLOCK_SLUGS.includes((b as { blockType?: string }).blockType as HomeStructuredBlockSlug),
  )
}
