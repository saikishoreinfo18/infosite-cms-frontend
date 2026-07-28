import * as cheerio from 'cheerio'

type AnyBlock = Record<string, unknown>

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function slugifyTabKey(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'tab'
  )
}

function iconClass($icon: { attr?: (name: string) => string | undefined } | null | undefined): string {
  const cls = String($icon?.attr?.('class') || '')
  const match = cls.match(/\bbi-[\w-]+\b/)
  return match?.[0] || 'bi-cpu-fill'
}

/** Parse sd-approach-v2 (and similar) HTML into an approachV2 block. */
export function parseApproachV2FromHtml(html: string): AnyBlock | null {
  if (!html || (!html.includes('sd-approach-v2') && !html.includes('sd-approach-v2-rail-btn'))) return null
  const $ = cheerio.load(html)
  const eyebrow = cleanText($('.sd-eyebrow').first().text()) || 'Our Approach'
  const title = cleanText($('.sd-section-title').first().text())
  const lead = cleanText($('.sd-section-lead').first().text())
  if (!title) return null

  const steps: AnyBlock[] = []
  const panels = $('.sd-approach-v2-stephead').toArray()
  const rails = $('.sd-approach-v2-rail-btn').toArray()

  const count = Math.max(panels.length, rails.length)
  for (let i = 0; i < count; i++) {
    const rail = rails[i] ? $(rails[i]) : null
    const panel = panels[i] ? $(panels[i]) : null
    const shortTitle = cleanText(rail?.find('.sd-approach-v2-rail-title').first().text() || '')
    const panelTitle = cleanText(panel?.find('.sd-pane-title').first().text() || '')
    const panelLead = cleanText(panel?.find('.sd-pane-lead').first().text() || '')
    const railDesc = cleanText(rail?.find('.sd-approach-v2-rail-desc').first().text() || '')
    const stepTitle = panelTitle || shortTitle
    const stepLead = panelLead || railDesc
    if (!stepTitle || !stepLead) continue

    const quickLinks: Array<{ label: string; href: string }> = []
    panel
      ?.find('a.sd-approach-v2-case-link, .sd-approach-v2-quick-links a[href]')
      .each((_, el) => {
        const a = $(el)
        const href = String(a.attr('href') || '').trim()
        const label = cleanText(a.find('span').first().text() || a.text())
        if (href && label) quickLinks.push({ label, href })
      })

    steps.push({
      icon: iconClass(rail?.find('i.bi').first() || $.root()),
      shortTitle: shortTitle || stepTitle,
      title: stepTitle,
      lead: stepLead,
      quickLinks,
    })
  }

  if (!steps.length) return null

  return {
    blockType: 'approachV2',
    blockName: 'Our Approach',
    eyebrow,
    title,
    lead: lead || undefined,
    steps,
  }
}

/** Industry card grids → cardGrid (preserves per-card copy). */
export function parseIndustryCardGridFromHtml(html: string, label?: string): AnyBlock | null {
  if (!html.includes('sd-industry-card') && !/industry/i.test(label || '')) return null
  const $ = cheerio.load(html)
  const cards: AnyBlock[] = []
  $('.sd-industry-card').each((_, el) => {
    const card = $(el)
    const tag = cleanText(card.find('.sd-industry-tag').first().text())
    const title = cleanText(card.find('.sd-industry-title, h3, h4').first().text())
    const description = cleanText(card.find('.sd-industry-description, p').first().text())
    if (!title) return
    cards.push({
      label: tag || undefined,
      title,
      description: description || undefined,
    })
  })
  if (!cards.length) return null
  const eyebrow = cleanText($('.sd-eyebrow').first().text()) || 'Industry Focus'
  const title = cleanText($('.sd-section-title').first().text()) || label || 'Industry solutions'
  return {
    blockType: 'cardGrid',
    blockName: label || 'Industry solutions',
    eyebrow,
    title,
    cards,
  }
}

/** Interactive industry section → industryFocus tabs (shared bullets from first cards). */
export function parseIndustryFocusFromHtml(html: string): AnyBlock | null {
  if (!html.includes('sd-industries-section') && !html.includes('sd-industry-card')) return null
  const $ = cheerio.load(html)
  const eyebrow = cleanText($('.sd-eyebrow').first().text()) || 'Industry Focus'
  const title = cleanText($('.sd-section-title').first().text()) || 'Tailored Solutions'
  const tabs: AnyBlock[] = []
  const bullets: Array<{ text: string }> = []

  $('.sd-industry-card').each((idx, el) => {
    const card = $(el)
    const label = cleanText(card.find('.sd-industry-tag').first().text())
    const cardTitle = cleanText(card.find('.sd-industry-title, h3').first().text())
    const description = cleanText(card.find('.sd-industry-description, p').first().text())
    const icon = iconClass(card.find('i.bi').first())
    if (!label && !cardTitle) return
    const tabLabel = label || cardTitle
    tabs.push({
      tabKey: slugifyTabKey(tabLabel) || `tab-${idx + 1}`,
      label: tabLabel,
      icon: icon || 'bi-building',
    })
    if (bullets.length < 4 && description) {
      const sentence = description.split(/(?<=[.!?])\s+/).find((s) => s.length > 20) || description
      bullets.push({ text: sentence.slice(0, 180) })
    }
  })

  // Also support button/tab rail patterns
  if (!tabs.length) {
    $('[data-industry], .sd-industry-tab, [data-tab-key]').each((idx, el) => {
      const node = $(el)
      const label = cleanText(node.text())
      if (!label) return
      tabs.push({
        tabKey: slugifyTabKey(node.attr('data-tab-key') || label) || `tab-${idx + 1}`,
        label,
        icon: iconClass(node.find('i.bi').first()) || 'bi-building',
      })
    })
  }

  if (!tabs.length) return null

  const firstDesc = cleanText($('.sd-industry-description, .sd-industry-title').first().text())
  return {
    blockType: 'industryFocus',
    blockName: 'Industry Focus',
    eyebrow,
    title,
    ctaLabel: cleanText($('a[href*="industries"]').first().text()) || 'Explore All Industries',
    ctaHref: $('a[href*="industries"]').first().attr('href') || '/industries',
    panelTag: 'Industry blueprint',
    panelTitle: cleanText($('.sd-industry-title').first().text()) || 'Tailored solutions aligned to business outcomes',
    panelLead: firstDesc.slice(0, 280) || 'Sector-specific focus areas and implementation themes.',
    tabs,
    bullets: bullets.length ? bullets : [{ text: 'Outcome-led roadmaps aligned to KPIs.' }],
  }
}

export function parseCaseStudiesRowFromHtml(html: string): AnyBlock | null {
  if (
    !html.includes('case-card') &&
    !html.includes('sd-cases-section') &&
    !html.includes('sd-case-section') &&
    !html.includes('case-studies-section')
  ) {
    return null
  }
  const $ = cheerio.load(html)
  const eyebrow =
    cleanText($('.impact-tag, .sd-eyebrow').first().text()) || 'Client Impact'
  const title =
    cleanText($('.impact-heading, .sd-section-title').first().text()) || 'Case Studies'
  const cta = $('a.v5-btn-outline, a[href*="case-studies"]').first()
  const cards: AnyBlock[] = []

  $('.case-card, .sd-case-card, article').each((_, el) => {
    const card = $(el)
    const cardTitle = cleanText(card.find('.case-card-title, h3, h4').first().text())
    if (!cardTitle) return
    const tag = cleanText(card.find('.case-card-tag, .sd-case-tag, .badge').first().text())
    const href = card.find('a[href]').first().attr('href') || '/case-studies'
    const img = card.find('img').first().attr('src') || undefined
    cards.push({
      title: cardTitle,
      tag: tag || undefined,
      href,
      legacyImageUrl: img,
    })
  })

  if (!cards.length) return null

  return {
    blockType: 'caseStudiesRow',
    blockName: 'Case studies',
    eyebrow,
    title,
    ctaLabel: cleanText(cta.text()) || 'View All Case Studies',
    ctaHref: cta.attr('href') || '/case-studies',
    cards: cards.slice(0, 6),
  }
}

export function parseKnowledgeHubFromHtml(html: string, dynamicSections?: AnyBlock): AnyBlock | null {
  if (!html.includes('sd-insights-section') && !html.includes('insight') && !/knowledge|insights/i.test(html.slice(0, 500))) {
    // still allow thin placeholders
    if (!/insights|knowledge hub/i.test(html)) return null
  }
  const $ = cheerio.load(html)
  const dyn = dynamicSections || {}
  const eyebrow = cleanText($('.sd-eyebrow').first().text()) || 'Knowledge Hub'
  const title =
    cleanText($('.sd-section-title, h2').first().text()) ||
    String(dyn.knowledgeHubTitle || 'Latest blogs and expert perspectives')
  const articles: AnyBlock[] = []
  $('article, .sd-insight-card, .insight-card').each((_, el) => {
    const card = $(el)
    const articleTitle = cleanText(card.find('h3, h4, .title').first().text())
    if (!articleTitle) return
    articles.push({
      title: articleTitle,
      badge: cleanText(card.find('.badge, .sd-badge').first().text()) || undefined,
      href: card.find('a[href]').first().attr('href') || '/blogs',
      legacyImageUrl: card.find('img').first().attr('src') || undefined,
    })
  })

  return {
    blockType: 'knowledgeHub',
    blockName: 'Knowledge Hub',
    eyebrow,
    title,
    ctaLabel: String(dyn.knowledgeHubCtaLabel || cleanText($('a[href*="blogs"]').first().text()) || 'All Articles'),
    ctaHref: String(dyn.knowledgeHubCtaHref || $('a[href*="blogs"]').first().attr('href') || '/blogs'),
    articles,
    emptyMessage: articles.length
      ? undefined
      : 'No articles configured in this block yet. Add article cards here or publish blog posts and link them.',
  }
}

export function parseTestimonialRowFromHtml(html: string, label?: string): AnyBlock | null {
  if (!/testimonial/i.test(label || '') && !html.includes('testimonial')) return null
  const $ = cheerio.load(html)
  const items: AnyBlock[] = []
  $('.testimonial, .sd-testimonial, blockquote, article').each((idx, el) => {
    const node = $(el)
    const quote = cleanText(node.find('p, .quote, blockquote').first().text() || node.text())
    if (!quote || quote.length < 20) return
    items.push({
      quote: quote.slice(0, 600),
      name: cleanText(node.find('.name, .author, strong').first().text()) || `Client ${idx + 1}`,
      role: cleanText(node.find('.role, .title').first().text()) || undefined,
    })
  })
  if (!items.length) return null
  return {
    blockType: 'testimonialRow',
    blockName: label || 'Testimonials',
    title: cleanText($('h2, .sd-section-title').first().text()) || 'Testimonials',
    items,
  }
}

export function parseLogoGridFromHtml(html: string, label?: string): AnyBlock | null {
  // LogoGrid only supports media relationships — without uploads, keep HTML via richText instead.
  if (!/certif|logo|partner/i.test(label || '')) return null
  return null
}

export function parseCtaSectionFromHtml(html: string, label?: string): AnyBlock | null {
  if (!/cta/i.test(label || '') && !html.includes('cta')) return null
  const $ = cheerio.load(html)
  const title = cleanText($('h2, h3, .sd-section-title').first().text())
  if (!title) return null
  const body = cleanText($('p').first().text())
  const primary = $('a[href]').first()
  return {
    blockType: 'ctaSection',
    blockName: label || 'CTA',
    title,
    body: body || undefined,
    primaryCTA: primary.attr('href')
      ? {
          type: 'custom',
          url: primary.attr('href'),
          label: cleanText(primary.text()) || 'Contact Us',
          newTab: false,
        }
      : undefined,
  }
}

/** Wrap arbitrary HTML as a richText block with a lexicalHtmlEmbed child (byte-preserving). */
export function htmlEmbedToRichTextBlock(html: string, label?: string, fullBleed = true): AnyBlock {
  return {
    blockType: 'richText',
    blockName: label || 'Content',
    fullBleed,
    content: {
      root: {
        type: 'root',
        format: '',
        indent: 0,
        version: 1,
        direction: null,
        children: [
          {
            type: 'block',
            format: '',
            version: 2,
            fields: {
              blockType: 'lexicalHtmlEmbed',
              label: label || 'Migrated HTML',
              html,
            },
          },
        ],
      },
    },
  }
}

/** Best-effort convert one htmlEmbed block to a structured block. */
export function convertHtmlEmbedBlock(block: AnyBlock, dynamicSections?: AnyBlock): AnyBlock {
  if (block.blockType !== 'htmlEmbed') return block
  const html = String(block.html || '')
  const label = String(block.label || block.blockName || '')
  const fullBleed = block.fullBleed !== false

  const approach = parseApproachV2FromHtml(html)
  if (approach) return approach

  const cases = parseCaseStudiesRowFromHtml(html)
  if (cases) return cases

  // Prefer cardGrid for rich industry card copy (better retention than shared-bullet industryFocus)
  if (/industry solutions/i.test(label) || (html.includes('sd-industry-card') && html.includes('sd-industry-description'))) {
    const grid = parseIndustryCardGridFromHtml(html, label)
    if (grid) return grid
  }

  const industry = parseIndustryFocusFromHtml(html)
  if (industry && /industry focus/i.test(label)) return industry

  const knowledge = parseKnowledgeHubFromHtml(html, dynamicSections)
  if (
    knowledge &&
    (/insight|knowledge/i.test(label) || html.includes('sd-insights-section')) &&
    !/archive|blogs —|blogs -/i.test(label)
  ) {
    return knowledge
  }

  const testimonials = parseTestimonialRowFromHtml(html, label)
  if (testimonials) return testimonials

  const logos = parseLogoGridFromHtml(html, label)
  if (logos) return logos

  const cta = parseCtaSectionFromHtml(html, label)
  if (cta && /^cta$/i.test(label)) return cta

  // Landing-style article cards (not archive listing pages — those keep full HTML)
  if (/landing|platform cards|product landing|industry landing|technology platform/i.test(label) && !/archive|blogs|whitepapers|case-studies|privacy|partners|newsrooms|about|careers|contact|policy|accelerators|clair/i.test(label)) {
    const $ = cheerio.load(html)
    const cards: AnyBlock[] = []
    $('article').each((_, el) => {
      const article = $(el)
      const title = cleanText(article.find('h3, h4, .h5').first().text())
      const description = cleanText(article.find('p').first().text())
      if (!title) return
      const anchor = article.find('a[href]').first()
      cards.push({
        title,
        description: description || undefined,
        link: anchor.attr('href')
          ? {
              type: 'custom',
              url: anchor.attr('href'),
              label: cleanText(anchor.text()) || 'Learn more',
              newTab: false,
            }
          : undefined,
      })
    })
    if (cards.length >= 2) {
      return {
        blockType: 'cardGrid',
        blockName: label || 'Cards',
        eyebrow: cleanText($('.sd-eyebrow').first().text()) || undefined,
        title: cleanText($('.sd-section-title, h2').first().text()) || label || 'Overview',
        cards,
      }
    }
  }

  return htmlEmbedToRichTextBlock(html, label, fullBleed)
}
