import {
  buildApproachV2LayoutBlock,
  buildCaseStudiesRowLayoutBlock,
} from '@/seed/serviceReferenceContent'

import { capabilityRouteSlug, serviceSlugForCapabilityPage } from '@/lib/capabilityServiceMap'
import { layoutHasBlockType } from '@/lib/layoutRegistry'
import {
  parseApproachV2FromHtml,
  parseCaseStudiesRowFromHtml,
  parseIndustryCardGridFromHtml,
  parseIndustryFocusFromHtml,
  parseKnowledgeHubFromHtml,
} from '@/lib/migrate/legacySectionParsers'
import { isLegacyMetricsHtmlEmbed, migrateLayoutMetricsBar, parseMetricsBarFromHtml } from '@/lib/migrate/metricsBarLayout'

type AnyBlock = Record<string, unknown>

const DEFAULT_METRICS = [
  { value: '2.4M+', label: 'Annual OPEX Saved', description: 'Measured delivery impact' },
  { value: '85%', label: 'Manual Effort Reduced', description: 'Automated operational workflows' },
  { value: '3.5x', label: 'Delivery Speed', description: 'Faster release cycle outcomes' },
  { value: '90%', label: 'Risk Mitigation', description: 'Lower incident and rework cost' },
]

export function isLegacyApproachEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return html.includes('sd-approach-v2') || label === 'Our Approach'
}

export function isLegacyCaseStudiesEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return (
    html.includes('sd-cases-section') ||
    html.includes('sd-case-section') ||
    html.includes('case-studies-section') ||
    html.includes('case-card') ||
    label === 'Case studies' ||
    label === 'Client Impact' ||
    label === 'Client Success' ||
    label === 'Client stories'
  )
}

export function isLegacyIndustryEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return (
    html.includes('sd-industries-section') ||
    html.includes('sd-industry-card') ||
    label === 'Industry Focus' ||
    label === 'Industry solutions' ||
    label === 'Industry' ||
    label === 'Industries (tabs)'
  )
}

export function isLegacyKnowledgeEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return html.includes('sd-insights-section') || label === 'Knowledge Hub' || label === 'Insights'
}

export function isLegacyNavigatorEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return (
    (html.includes('sd-timeline') && html.includes('sd-capabilities')) || label === 'Capability navigator'
  )
}

function firstHtmlMatching(layout: AnyBlock[], predicate: (b: unknown) => boolean): string {
  for (const block of layout) {
    if (predicate(block)) return String((block as AnyBlock).html || '')
  }
  return ''
}

function replaceFirstLegacy(
  layout: AnyBlock[],
  predicate: (b: unknown) => boolean,
  replacement: AnyBlock,
  dropDuplicates: boolean,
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
      if (dropDuplicates) continue
    }
    next.push(block)
  }

  if (!replaced) return { layout, changed: false }
  return { layout: next, changed }
}

function insertAfterHeroOrApproach(layout: AnyBlock[], block: AnyBlock): AnyBlock[] {
  const approachIdx = layout.findIndex((b) => b.blockType === 'approachV2' || isLegacyApproachEmbed(b))
  const heroIdx = layout.findIndex((b) => b.blockType === 'hero')
  const insertAt = approachIdx >= 0 ? approachIdx + 1 : heroIdx >= 0 ? heroIdx + 1 : layout.length
  const next = [...layout]
  next.splice(insertAt, 0, block)
  return next
}

export function defaultIndustryBlock(): AnyBlock {
  return {
    blockType: 'industryFocus',
    blockName: 'Industry Focus',
    eyebrow: 'Industry Focus',
    title: 'Tailored Solutions',
    ctaLabel: 'Explore All Industries',
    ctaHref: '/industries',
    panelTag: 'Industry blueprint',
    panelTitle: 'Tailored solutions aligned to business outcomes',
    panelLead: 'Sector-specific focus areas and implementation themes.',
    tabs: [
      { tabKey: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
      { tabKey: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
      { tabKey: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
    ],
    bullets: [{ text: 'Outcome-led roadmaps aligned to KPIs.' }, { text: 'Repeatable delivery accelerators.' }],
  }
}

export function defaultKnowledgeBlock(dynamicSections?: AnyBlock): AnyBlock {
  const dyn = dynamicSections || {}
  return {
    blockType: 'knowledgeHub',
    blockName: 'Knowledge Hub',
    eyebrow: 'Knowledge Hub',
    title: String(dyn.knowledgeHubTitle || 'Latest blogs and expert perspectives'),
    ctaLabel: String(dyn.knowledgeHubCtaLabel || 'All Articles'),
    ctaHref: String(dyn.knowledgeHubCtaHref || '/blogs'),
    articles: [],
    emptyMessage:
      'No articles configured in this block yet. Add article cards here or publish blog posts and link them.',
  }
}

export function migrateCapabilityPageLayout(
  pageSlug: string,
  layout: unknown,
  dynamicSections?: unknown,
): { layout: AnyBlock[]; changed: boolean; notes: string[] } {
  if (!Array.isArray(layout)) return { layout: [], changed: false, notes: [] }
  const routeSlug = capabilityRouteSlug(pageSlug)
  const serviceSlug = serviceSlugForCapabilityPage(pageSlug)
  if (!routeSlug) return { layout: layout as AnyBlock[], changed: false, notes: [] }

  let next = [...(layout as AnyBlock[])]
  let changed = false
  const notes: string[] = []
  const dyn = (dynamicSections || {}) as AnyBlock

  if (!layoutHasBlockType(next, 'metricsBar') && next.some(isLegacyMetricsHtmlEmbed)) {
    let metricsItems = [...DEFAULT_METRICS]
    for (const block of next) {
      if (isLegacyMetricsHtmlEmbed(block)) {
        const parsed = parseMetricsBarFromHtml(String((block as AnyBlock).html || ''))
        if (parsed.length) {
          metricsItems = parsed.map((item) => ({
            value: item.value,
            label: item.label,
            description: item.description || '',
          }))
        }
        break
      }
    }
    const migrated = migrateLayoutMetricsBar(next, metricsItems)
    if (JSON.stringify(migrated) !== JSON.stringify(next)) {
      next = migrated
      changed = true
      notes.push('metricsBar')
    }
  }

  if (!layoutHasBlockType(next, 'approachV2')) {
    const hasApproachHtml = next.some(isLegacyApproachEmbed)
    const approachHtml = firstHtmlMatching(next, isLegacyApproachEmbed)
    const navigatorHtml = firstHtmlMatching(next, isLegacyNavigatorEmbed)
    const parsed =
      (approachHtml && parseApproachV2FromHtml(approachHtml)) ||
      (navigatorHtml && parseApproachV2FromHtml(navigatorHtml)) ||
      null

    if (parsed) {
      const result = replaceFirstLegacy(
        next,
        (b) => isLegacyApproachEmbed(b) || isLegacyNavigatorEmbed(b),
        parsed,
        true,
      )
      next = result.layout.filter((b) => !isLegacyNavigatorEmbed(b) && !isLegacyApproachEmbed(b))
      if (!layoutHasBlockType(next, 'approachV2')) next = insertAfterHeroOrApproach(next, parsed)
      changed = true
      notes.push('approachV2:parsed')
    } else if (hasApproachHtml && serviceSlug) {
      // Seed only when real approach HTML exists but Cheerio parse failed
      const useAiMl = routeSlug.includes('ai-and-ml') || routeSlug === 'generative-ai' || routeSlug === 'cognitive-ai'
      const approachBlock = buildApproachV2LayoutBlock(serviceSlug, {
        capabilityRouteSlug: routeSlug,
        useAiMlSteps: useAiMl,
      })
      if (approachBlock) {
        const result = replaceFirstLegacy(next, isLegacyApproachEmbed, approachBlock, true)
        if (result.changed) {
          next = result.layout
          changed = true
          notes.push('approachV2:seed')
        }
      }
    }
    // navigator-only without parseable approach → leave for residual richText (preserves words)
  } else {
    const before = next.length
    next = next.filter((b) => !isLegacyNavigatorEmbed(b) && !isLegacyApproachEmbed(b))
    if (next.length !== before) {
      changed = true
      notes.push('approachV2:strip-legacy')
    }
  }

  if (!layoutHasBlockType(next, 'caseStudiesRow') && next.some(isLegacyCaseStudiesEmbed)) {
    const html = firstHtmlMatching(next, isLegacyCaseStudiesEmbed)
    const parsed = html ? parseCaseStudiesRowFromHtml(html) : null
    if (parsed) {
      const result = replaceFirstLegacy(next, isLegacyCaseStudiesEmbed, parsed, true)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('caseStudiesRow:parsed')
      }
    }
    // if parse fails, leave embed for residual richText
  }

  if (
    !layoutHasBlockType(next, 'industryFocus') &&
    !next.some((b) => b.blockType === 'cardGrid' && /industry/i.test(String(b.blockName || b.title || ''))) &&
    next.some(isLegacyIndustryEmbed)
  ) {
    const html = firstHtmlMatching(next, isLegacyIndustryEmbed)
    const industryBlock =
      (html && parseIndustryCardGridFromHtml(html)) || (html && parseIndustryFocusFromHtml(html)) || null
    if (industryBlock) {
      const result = replaceFirstLegacy(next, isLegacyIndustryEmbed, industryBlock, true)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push(`${String(industryBlock.blockType)}:parsed`)
      }
    }
  }

  if (!layoutHasBlockType(next, 'knowledgeHub') && next.some(isLegacyKnowledgeEmbed)) {
    const html = firstHtmlMatching(next, isLegacyKnowledgeEmbed)
    const parsed = html ? parseKnowledgeHubFromHtml(html, dyn) : null
    if (parsed) {
      const result = replaceFirstLegacy(next, isLegacyKnowledgeEmbed, parsed, true)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('knowledgeHub:parsed')
      }
    } else if (html && html.length < 200) {
      // thin placeholder → empty knowledge hub is fine
      const result = replaceFirstLegacy(next, isLegacyKnowledgeEmbed, defaultKnowledgeBlock(dyn), true)
      if (result.changed) {
        next = result.layout
        changed = true
        notes.push('knowledgeHub:thin')
      }
    }
  }

  if (dyn.approachUseCmsContent !== true) notes.push('hint:set approachUseCmsContent')
  if (dyn.industryFocusUseCmsContent !== true) notes.push('hint:set industryFocusUseCmsContent')

  return { layout: next, changed, notes }
}
