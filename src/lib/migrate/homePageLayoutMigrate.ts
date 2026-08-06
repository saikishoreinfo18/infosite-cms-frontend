import { layoutHasBlockType } from '@/lib/layoutRegistry'

type AnyBlock = Record<string, unknown>

function stripTags(s: string): string {
  return s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function blockLabel(block: unknown): string {
  if (!block || typeof block !== 'object') return ''
  const row = block as AnyBlock
  return String(row.label || row.blockName || '')
}

function blockHtml(block: unknown): string {
  if (!block || typeof block !== 'object') return ''
  return String((block as AnyBlock).html || '')
}

export function isHomeHeroEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = blockHtml(block)
  const label = blockLabel(block)
  return html.includes('hero-banner-new') || label.toUpperCase().includes('HERO BANNER')
}

export function isHomeAiSearchEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = blockHtml(block)
  const label = blockLabel(block)
  return html.includes('figma-search-strip') || label.toUpperCase().includes('AI SEARCH')
}

export function isHomeUniqueIpEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  return blockHtml(block).includes('id="unique-ip"') || blockLabel(block).includes('UNIQUE IP')
}

export function isHomeMegaGlassEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = blockHtml(block)
  return (
    html.includes('impact-section') ||
    html.includes('partner_block') ||
    html.includes('industries-section') ||
    html.includes('testimonials-section') ||
    html.includes('join-team')
  )
}

function parseHomeHeroFromHtml(html: string): AnyBlock {
  const h1Start = html.indexOf('hero-title-main')
  const h1Open = h1Start >= 0 ? html.lastIndexOf('<h1', h1Start) : -1
  const h1Close = h1Open >= 0 ? html.indexOf('</h1>', h1Open) : -1
  const accentStart = html.indexOf('hero-title-accent')
  const accentOpen = accentStart >= 0 ? html.indexOf('>', accentStart) + 1 : -1
  const accentClose = accentOpen > 0 ? html.indexOf('</span>', accentOpen) : -1
  const videoMarker = 'type="video/mp4"'
  const videoIdx = html.indexOf(videoMarker)
  const srcStart = videoIdx >= 0 ? html.lastIndexOf('src="', videoIdx) : -1
  const videoUrl =
    srcStart >= 0 ? html.slice(srcStart + 5, html.indexOf('"', srcStart + 5)) : '/legacy/images/media/Banner1.mp4'

  let title = 'Engineering Intelligent Products, Solutions & Business Outcomes with'
  let highlight = 'AI, Cloud & Enterprise Platforms'
  if (h1Open >= 0 && h1Close > h1Open) {
    const raw = html.slice(h1Open, h1Close)
    const withoutAccent = raw.replace(/<span class="hero-title-accent"[\s\S]*?<\/span>/i, '')
    title = stripTags(withoutAccent) || title
  }
  if (accentOpen > 0 && accentClose > accentOpen) {
    highlight = stripTags(html.slice(accentOpen, accentClose)) || highlight
  }

  return {
    blockType: 'hero',
    blockName: 'Home hero',
    overlay: 'v5',
    backgroundType: 'video',
    backgroundVideoUrl: videoUrl || '/legacy/images/media/Banner1.mp4',
    title,
    highlight,
    titleIsHtml: false,
    fullBleed: true,
  }
}

function parseTrustedByFromHtml(html: string): AnyBlock {
  const logos: Array<{ label: string }> = []
  const seen = new Set<string>()
  for (const chunk of html.split('trusted-logo-item')) {
    const altIdx = chunk.indexOf('alt="')
    if (altIdx < 0) continue
    const alt = chunk.slice(altIdx + 5, chunk.indexOf('"', altIdx + 5)).trim()
    if (!alt || seen.has(alt)) continue
    seen.add(alt)
    logos.push({ label: alt })
  }

  return {
    blockType: 'trustedByMarquee',
    blockName: 'Trusted by',
    eyebrow: 'Trusted by',
    logos: logos.length ? logos : [{ label: 'Katalon' }, { label: 'ADP' }, { label: 'Cisco' }],
  }
}

function parseAiSearchFromHtml(html: string): AnyBlock {
  const headingIdx = html.indexOf('figma-search-heading')
  const headingOpen = headingIdx >= 0 ? html.indexOf('>', headingIdx) + 1 : -1
  const headingClose = headingOpen > 0 ? html.indexOf('</h2>', headingOpen) : -1
  const placeholderIdx = html.indexOf('placeholder="')
  const placeholder =
    placeholderIdx >= 0
      ? html.slice(placeholderIdx + 13, html.indexOf('"', placeholderIdx + 13))
      : 'Please ask a question or initiate a search'
  let heading = 'Have tech questions?\nOur AI answer engine can help'
  if (headingOpen > 0 && headingClose > headingOpen) {
    heading = stripTags(html.slice(headingOpen, headingClose))
  }

  return {
    blockType: 'aiSearchStrip',
    blockName: 'AI search strip',
    heading: heading.includes('\n') ? heading : heading.replace(/\?\s+/, '?\n'),
    placeholder,
  }
}

function parsePartnerLogosFromHtml(html: string): AnyBlock {
  const items: Array<{ name: string }> = []
  const seen = new Set<string>()
  for (const chunk of html.split('partner-logo-item')) {
    const altIdx = chunk.indexOf('alt="')
    if (altIdx < 0) continue
    const name = chunk.slice(altIdx + 5, chunk.indexOf('"', altIdx + 5)).trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    items.push({ name })
  }

  return {
    blockType: 'logoGrid',
    blockName: 'Technology partners',
    title: 'Technology Partners',
    items: items.length
      ? items
      : [
          { name: 'AWS Partner' },
          { name: 'Azure Partner' },
          { name: 'Google Cloud Partner' },
          { name: 'Databricks Partner' },
        ],
  }
}

function parseTestimonialsFromHtml(html: string): AnyBlock {
  const items: Array<{ quote: string; name: string; role: string; company: string }> = []
  const chunks = html.split('testimonial-quote-card')
  for (const chunk of chunks.slice(1, 8)) {
    const quoteMatch = chunk.match(/<p[^>]*>([\s\S]*?)<\/p>/i)
    const nameMatch = chunk.match(/<strong[^>]*>([\s\S]*?)<\/strong>/i)
    const roleMatch = chunk.match(/<span[^>]*>([\s\S]*?)<\/span>/i)
    const quote = quoteMatch ? stripTags(quoteMatch[1]) : ''
    const name = nameMatch ? stripTags(nameMatch[1]) : ''
    const roleCompany = roleMatch ? stripTags(roleMatch[1]) : ''
    if (!quote || !name) continue
    const [role = '', company = ''] = roleCompany.split(',').map((s) => s.trim())
    items.push({ quote, name, role, company })
  }

  return {
    blockType: 'testimonialRow',
    blockName: 'Testimonials',
    title: 'What our clients say',
    items: items.length
      ? items
      : [
          {
            quote: 'They stayed through production cutover and the noisy first month.',
            name: 'Program Lead',
            role: 'Cloud',
            company: '',
          },
        ],
  }
}

function buildMegaGlassBlocks(html: string): AnyBlock[] {
  const blocks: AnyBlock[] = []

  if (html.includes('impact-section') || html.includes('impact-card')) {
    blocks.push({
      blockType: 'caseStudiesRow',
      blockName: 'Client Impact',
      eyebrow: 'Client Impact',
      title: 'Case Studies',
      ctaLabel: 'View All Case Studies',
      ctaHref: '/case-studies',
      cards: [
        {
          title: 'AI Agent for Interviews that Delivers 40% less workload & Faster Scheduling',
          tag: 'HR Tech',
          href: '/case-studies/ai-interview-agent-for-smarter-hiring',
          legacyImageUrl: '/legacy/images/figma-home/impact-card-main.jpg',
        },
      ],
    })
  }

  if (html.includes('partner_block')) {
    blocks.push(parsePartnerLogosFromHtml(html))
  }

  if (html.includes('industries-section') || html.includes('industrues_block')) {
    blocks.push({
      blockType: 'industryFocus',
      blockName: 'Industries showcase',
      eyebrow: 'Industries',
      title: 'Industries We Serve',
      ctaLabel: 'Explore All Industries',
      ctaHref: '/industries',
      panelTag: 'Industry blueprint',
      panelTitle: 'Tailored solutions aligned to business outcomes',
      panelLead:
        'Delivering AI-driven solutions across industries to optimize operations, reduce risks, and unlock real-time decision intelligence.',
      tabs: [
        { tabKey: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
        { tabKey: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
        { tabKey: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
      ],
      bullets: [{ text: 'Outcome-led roadmaps aligned to KPIs.' }],
    })
  }

  if (html.includes('data-home-insights-section')) {
    blocks.push({
      blockType: 'knowledgeHub',
      blockName: 'Insights & resources',
      eyebrow: 'Knowledge Hub',
      title: 'Insights & Resources',
      ctaLabel: 'All Articles',
      ctaHref: '/blogs',
      articles: [],
    })
  }

  if (html.includes('testimonials-section')) {
    blocks.push(parseTestimonialsFromHtml(html))
  }

  if (html.includes('join-team')) {
    blocks.push({
      blockType: 'ctaSection',
      blockName: 'Join our team',
      title: 'Join Our Team',
      body: 'Join a team of innovators, builders, and problem-solvers transforming businesses with AI, Cloud, and cutting-edge technology.',
      ctaLabel: 'Get Started',
      ctaHref: '/careers',
    })
  }

  return blocks
}

export function migrateHomePageLayout(layout: unknown): { layout: AnyBlock[]; changed: boolean; notes: string[] } {
  if (!Array.isArray(layout)) return { layout: [], changed: false, notes: [] }

  const notes: string[] = []
  const next: AnyBlock[] = []
  let changed = false

  for (const block of layout) {
    if (!block || typeof block !== 'object') {
      next.push(block as AnyBlock)
      continue
    }

    const row = block as AnyBlock

    if (isHomeHeroEmbed(row)) {
      if (!layoutHasBlockType(next, 'hero')) {
        const html = blockHtml(row)
        next.push(parseHomeHeroFromHtml(html))
        notes.push('hero')
        changed = true
        if (!layoutHasBlockType(next, 'trustedByMarquee') && html.includes('trusted-logo-item')) {
          next.push(parseTrustedByFromHtml(html))
          notes.push('trustedByMarquee')
        }
      }
      continue
    }

    if (isHomeAiSearchEmbed(row)) {
      if (!layoutHasBlockType(next, 'aiSearchStrip')) {
        next.push(parseAiSearchFromHtml(blockHtml(row)))
        notes.push('aiSearchStrip')
        changed = true
      }
      continue
    }

    if (isHomeUniqueIpEmbed(row)) {
      next.push(row)
      notes.push('unique-ip:kept-html (structured homeUniqueIp block pending)')
      continue
    }

    if (isHomeMegaGlassEmbed(row)) {
      const html = blockHtml(row)
      const replacements = buildMegaGlassBlocks(html)
      if (replacements.length) {
        next.push(...replacements)
        notes.push(`mega-glass→${replacements.map((b) => String(b.blockType)).join('+')}`)
        changed = true
      } else {
        next.push(row)
      }
      continue
    }

    if (row.blockType === 'htmlEmbed') {
      next.push(row)
      continue
    }

    next.push(row)
  }

  return { layout: next, changed, notes: [...new Set(notes)] }
}
