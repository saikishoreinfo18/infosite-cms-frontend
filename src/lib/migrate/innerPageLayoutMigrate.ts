import { layoutHasBlockType } from '@/lib/layoutRegistry'
import {
  isLegacyPortfolioHtmlEmbed,
  migrateLayoutToCapabilityPortfolioBlock,
} from '@/lib/capabilitiesPageLayout'
import { isLegacyMetricsHtmlEmbed } from '@/lib/migrate/metricsBarLayout'
import { buildFaqBlockFromHtml, isFaqOnlyEmbed, isLegacyFaqEmbed, migrateLayoutFaqBlock } from '@/lib/migrate/faqLayout'
import {
  parseApproachV2FromHtml,
  parseCaseStudiesRowFromHtml,
  parseIndustryCardGridFromHtml,
  parseIndustryFocusFromHtml,
  parseKnowledgeHubFromHtml,
} from '@/lib/migrate/legacySectionParsers'

import {
  buildApproachV2LayoutBlock,
  buildCaseStudiesRowLayoutBlock,
} from '@/seed/serviceReferenceContent'

import {
  defaultIndustryBlock,
  defaultKnowledgeBlock,
  isLegacyApproachEmbed,
  isLegacyCaseStudiesEmbed,
  isLegacyIndustryEmbed,
  isLegacyKnowledgeEmbed,
  isLegacyNavigatorEmbed,
  migrateCapabilityPageLayout,
} from './capabilityLayoutMigrate'
import { caseRouteSlugForInnerPage, serviceSlugForInnerPage } from './innerPageServiceMap'
import { migrateMarketingLandingLayout } from './marketingLayoutMigrate'

type AnyBlock = Record<string, unknown>

function slugifyTabKey(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'tab'
  )
}

/** Fix layout blocks that fail Payload validation when persisting migrated data. */
export function sanitizeLayoutForSave(layout: AnyBlock[]): AnyBlock[] {
  return layout.map((block) => {
    if (block.blockType !== 'industryFocus' || !Array.isArray(block.tabs)) return block
    const tabs = (block.tabs as AnyBlock[]).map((tab, idx) => {
      const label = String(tab.label || '')
      let tabKey = String(tab.tabKey || '').trim()
      if (!tabKey || /\s|&/.test(tabKey) || tabKey.length > 32) {
        tabKey = slugifyTabKey(label || tabKey) || `tab-${idx + 1}`
      }
      return { ...tab, tabKey }
    })
    return { ...block, tabs }
  })
}

export {
  isLegacyApproachEmbed,
  isLegacyCaseStudiesEmbed,
  isLegacyIndustryEmbed,
  isLegacyKnowledgeEmbed,
  isLegacyNavigatorEmbed,
  isLegacyFaqEmbed,
  isLegacyMetricsHtmlEmbed,
  isLegacyPortfolioHtmlEmbed,
}

/** Remove legacy htmlEmbed sections when an equivalent structured block is already present. */
export function stripRedundantLegacyEmbeds(layout: AnyBlock[]): { layout: AnyBlock[]; changed: boolean } {
  const has = (type: string) => layoutHasBlockType(layout, type)
  let changed = false
  const next = layout.filter((block) => {
    if (block?.blockType !== 'htmlEmbed') return true
    if (has('approachV2') && (isLegacyApproachEmbed(block) || isLegacyNavigatorEmbed(block) || isLegacyTimelineApproachEmbed(block))) {
      changed = true
      return false
    }
    if (has('metricsBar') && isLegacyMetricsHtmlEmbed(block)) {
      changed = true
      return false
    }
    if (has('caseStudiesRow') && isLegacyCaseStudiesEmbed(block)) {
      changed = true
      return false
    }
    if ((has('industryFocus') || has('cardGrid')) && isLegacyIndustryEmbed(block)) {
      changed = true
      return false
    }
    if (has('knowledgeHub') && isLegacyKnowledgeEmbed(block)) {
      changed = true
      return false
    }
    if (has('faq') && (isLegacyFaqEmbed(block) || isFaqOnlyEmbed(block))) {
      changed = true
      return false
    }
    if (has('capabilityPortfolio') && isLegacyPortfolioHtmlEmbed(block)) {
      changed = true
      return false
    }
    return true
  })
  return { layout: next, changed }
}

function isLegacyTimelineApproachEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  if (isLegacyNavigatorEmbed(block) || isLegacyApproachEmbed(block)) return false
  return html.includes('sd-timeline') || /timeline|our approach/i.test(label)
}

function isLegacyApproachOrNavigatorEmbed(block: unknown): boolean {
  return isLegacyApproachEmbed(block) || isLegacyNavigatorEmbed(block) || isLegacyTimelineApproachEmbed(block)
}

function replaceFirstLegacyDrop(
  layout: AnyBlock[],
  predicate: (b: unknown) => boolean,
  replacement: AnyBlock,
): { layout: AnyBlock[]; changed: boolean } {
  let changed = false
  let replaced = false
  const next: AnyBlock[] = []
  for (const block of layout) {
    if (predicate(block)) {
      changed = true
      if (!replaced) {
        next.push(replacement)
        replaced = true
      }
      continue
    }
    next.push(block)
  }
  if (!replaced) return { layout, changed: false }
  return { layout: next, changed }
}

function firstLegacyHtml(layout: AnyBlock[], predicate: (b: unknown) => boolean): string {
  for (const block of layout) {
    if (predicate(block)) return String(block.html || '')
  }
  return ''
}

/** Non-capability pages: case studies, industry, knowledge, FAQ, portfolio cleanup. */
export function migrateInnerPageLayout(
  pageSlug: string,
  layout: unknown,
  dynamicSections?: unknown,
): { layout: AnyBlock[]; changed: boolean; notes: string[] } {
  if (!Array.isArray(layout)) return { layout: [], changed: false, notes: [] }
  const slug = String(pageSlug || '')
  if (slug.startsWith('capability/')) {
    return { layout: layout as AnyBlock[], changed: false, notes: [] }
  }

  let next = [...(layout as AnyBlock[])]
  let changed = false
  const notes: string[] = []
  const dyn = (dynamicSections || {}) as AnyBlock

  const faqMigrated = migrateLayoutFaqBlock(next)
  if (faqMigrated.changed) {
    next = faqMigrated.layout
    changed = true
    notes.push('faq')
  }

  const caseRoute = caseRouteSlugForInnerPage(slug)
  const serviceSlug = serviceSlugForInnerPage(slug)

  if (!layoutHasBlockType(next, 'approachV2') && next.some(isLegacyApproachOrNavigatorEmbed)) {
    const html = firstLegacyHtml(next, isLegacyApproachOrNavigatorEmbed)
    const parsed = html ? parseApproachV2FromHtml(html) : null
    if (parsed) {
      const result = replaceFirstLegacyDrop(next, isLegacyApproachOrNavigatorEmbed, parsed)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('approachV2:parsed')
      }
    } else if (next.some(isLegacyApproachEmbed) && serviceSlug) {
      const useAiMl = caseRoute.includes('ai-and-ml') || caseRoute === 'generative-ai' || caseRoute === 'cognitive-ai'
      const approachBlock = buildApproachV2LayoutBlock(serviceSlug, {
        capabilityRouteSlug: caseRoute,
        useAiMlSteps: useAiMl,
      })
      if (approachBlock) {
        const result = replaceFirstLegacyDrop(next, isLegacyApproachEmbed, approachBlock)
        if (result.changed) {
          next = result.layout
          changed = true
          notes.push('approachV2:seed')
        }
      }
    }
  }

  if (!layoutHasBlockType(next, 'caseStudiesRow') && next.some(isLegacyCaseStudiesEmbed)) {
    const html = firstLegacyHtml(next, isLegacyCaseStudiesEmbed)
    const parsed = html ? parseCaseStudiesRowFromHtml(html) : null
    if (parsed) {
      const result = replaceFirstLegacyDrop(next, isLegacyCaseStudiesEmbed, parsed)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('caseStudiesRow:parsed')
      }
    }
  }

  if (!layoutHasBlockType(next, 'industryFocus') && next.some(isLegacyIndustryEmbed)) {
    const html = firstLegacyHtml(next, isLegacyIndustryEmbed)
    const industryBlock =
      (html && parseIndustryCardGridFromHtml(html)) || (html && parseIndustryFocusFromHtml(html)) || null
    if (industryBlock) {
      const result = replaceFirstLegacyDrop(next, isLegacyIndustryEmbed, industryBlock)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push(`${String(industryBlock.blockType)}:parsed`)
      }
    }
  }

  if (!layoutHasBlockType(next, 'knowledgeHub') && next.some(isLegacyKnowledgeEmbed)) {
    const html = firstLegacyHtml(next, isLegacyKnowledgeEmbed)
    const parsed = html ? parseKnowledgeHubFromHtml(html, dyn) : null
    if (parsed) {
      const result = replaceFirstLegacyDrop(next, isLegacyKnowledgeEmbed, parsed)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('knowledgeHub:parsed')
      }
    } else if (html && html.length < 200) {
      const result = replaceFirstLegacyDrop(next, isLegacyKnowledgeEmbed, defaultKnowledgeBlock(dyn))
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('knowledgeHub:thin')
      }
    }
  }

  const stripped = stripRedundantLegacyEmbeds(next)
  if (stripped.changed) {
    next = stripped.layout
    changed = true
    notes.push('strip-redundant')
  }

  const marketing = migrateMarketingLandingLayout(slug, next)
  if (marketing.changed) {
    next = marketing.layout
    changed = true
    notes.push(...marketing.notes)
  }

  return { layout: next, changed, notes: [...new Set(notes)] }
}

/** Capability pages: full bundle + FAQ + strip redundant embeds. */
export function migrateCapabilityPageLayoutFull(
  pageSlug: string,
  layout: unknown,
  dynamicSections?: unknown,
): { layout: AnyBlock[]; changed: boolean; notes: string[] } {
  const base = migrateCapabilityPageLayout(pageSlug, layout, dynamicSections)
  let next = base.layout
  let changed = base.changed
  const notes = [...base.notes]

  const faqMigrated = migrateLayoutFaqBlock(next)
  if (faqMigrated.changed) {
    next = faqMigrated.layout
    changed = true
    notes.push('faq')
  }

  const stripped = stripRedundantLegacyEmbeds(next)
  if (stripped.changed) {
    next = stripped.layout
    changed = true
    notes.push('strip-redundant')
  }

  return { layout: next, changed, notes: [...new Set(notes)] }
}

export function buildFaqBlockFromEmbedHtml(html: string): AnyBlock | null {
  return buildFaqBlockFromHtml(html)
}

export function applyCapabilityPortfolioToLayout(
  layout: unknown,
  portfolioBlock: AnyBlock,
): { layout: AnyBlock[]; changed: boolean } {
  if (!Array.isArray(layout)) return { layout: [], changed: false }
  if (layoutHasBlockType(layout, 'capabilityPortfolio')) {
    const stripped = stripRedundantLegacyEmbeds(layout as AnyBlock[])
    return { layout: stripped.layout, changed: stripped.changed }
  }
  if (!layout.some(isLegacyPortfolioHtmlEmbed)) {
    return { layout: layout as AnyBlock[], changed: false }
  }
  const migrated = migrateLayoutToCapabilityPortfolioBlock(layout as AnyBlock[], portfolioBlock)
  const stripped = stripRedundantLegacyEmbeds(migrated)
  return { layout: stripped.layout, changed: true }
}
