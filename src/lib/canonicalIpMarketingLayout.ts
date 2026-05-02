import {
  buildIpAcceleratorsHtmlBlocks,
  buildIpClairAiHtmlBlocks,
  getIpAcceleratorsHeroBlock,
  getIpClairAiHeroBlock,
} from '@/seed/marketingReferenceContent'

/**
 * IP marketing pages were previously stored with large legacy HTML embeds in Payload.
 * We always render the current reference layout so stale CMS rows cannot surface old sections.
 */
export function applyCanonicalIpMarketingLayout(pathSlug: string, page: Record<string, unknown>): Record<string, unknown> {
  if (pathSlug === 'ip-clair-ai') {
    return {
      ...page,
      mainContent: null,
      layout: [getIpClairAiHeroBlock(), ...buildIpClairAiHtmlBlocks()] as unknown[],
    }
  }
  if (pathSlug === 'ip-accelerators') {
    const prevDs =
      page.dynamicSections && typeof page.dynamicSections === 'object' && !Array.isArray(page.dynamicSections)
        ? (page.dynamicSections as Record<string, unknown>)
        : {}
    return {
      ...page,
      mainContent: null,
      layout: [getIpAcceleratorsHeroBlock(), ...buildIpAcceleratorsHtmlBlocks()] as unknown[],
      dynamicSections: {
        ...prevDs,
        /** Used by `industrySectionHtml`: eyebrow + H2 above the industry tab grid (service-detail pattern). */
        industryFocusTitle: 'Where accelerators help',
        industryFocusSubtitle: 'Industry outcomes without one-off science projects',
      },
    }
  }
  return page
}
