import * as cheerio from 'cheerio'

import { layoutHasBlockType } from '@/lib/layoutRegistry'

type AnyBlock = Record<string, unknown>

const MARKETING_LANDING_SLUGS = new Set(['industries', 'technology', 'product'])

function parseCardsFromHtml(html: string): AnyBlock[] {
  const $ = cheerio.load(html)
  const cards: AnyBlock[] = []

  $('article').each((_, el) => {
    const article = $(el)
    const title = article.find('h3, h4, .h5').first().text().replace(/\s+/g, ' ').trim()
    const description = article.find('p').first().text().replace(/\s+/g, ' ').trim()
    const anchor = article.find('a[href]').first()
    const href = anchor.attr('href') || ''
    const ctaLabel = anchor.text().replace(/\s+/g, ' ').trim()
    if (!title) return
    cards.push({
      title,
      description: description || undefined,
      link: href
        ? {
            type: 'custom',
            url: href,
            label: ctaLabel || 'Learn more',
            newTab: false,
          }
        : undefined,
    })
  })

  return cards
}

function buildCardGridFromEmbed(block: AnyBlock): AnyBlock | null {
  const html = String(block.html || '')
  if (!html.trim()) return null

  const $ = cheerio.load(html)
  const eyebrow = $('.sd-eyebrow').first().text().replace(/\s+/g, ' ').trim() || undefined
  const title =
    $('.sd-section-title').first().text().replace(/\s+/g, ' ').trim() ||
    String(block.label || block.blockName || 'Overview')

  const cards = parseCardsFromHtml(html)
  if (!cards.length) return null

  return {
    blockType: 'cardGrid',
    blockName: String(block.label || block.blockName || 'Cards'),
    eyebrow,
    title,
    cards,
  }
}

function isMarketingLandingEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '').toLowerCase()
  return (
    label.includes('landing') ||
    label.includes('industry') ||
    label.includes('technology') ||
    label.includes('product') ||
    html.includes('industry-landing-card') ||
    html.includes('theme-v2-card') ||
    html.includes('v5-glass-card')
  )
}

/** Marketing index pages: replace landing-card htmlEmbed with cardGrid. */
export function migrateMarketingLandingLayout(
  pageSlug: string,
  layout: unknown,
): { layout: AnyBlock[]; changed: boolean; notes: string[] } {
  if (!Array.isArray(layout)) return { layout: [], changed: false, notes: [] }
  const slug = String(pageSlug || '')
  if (!MARKETING_LANDING_SLUGS.has(slug)) {
    return { layout: layout as AnyBlock[], changed: false, notes: [] }
  }

  let next = [...(layout as AnyBlock[])]
  let changed = false
  const notes: string[] = []

  if (!layoutHasBlockType(next, 'cardGrid')) {
    const rebuilt: AnyBlock[] = []
    let replaced = false
    for (const block of next) {
      if (!replaced && isMarketingLandingEmbed(block)) {
        const cardGrid = buildCardGridFromEmbed(block as AnyBlock)
        if (cardGrid) {
          rebuilt.push(cardGrid)
          replaced = true
          changed = true
          notes.push('cardGrid')
          continue
        }
      }
      rebuilt.push(block)
    }
    if (changed) next = rebuilt
  }

  return { layout: next, changed, notes }
}

export { MARKETING_LANDING_SLUGS, isMarketingLandingEmbed }
