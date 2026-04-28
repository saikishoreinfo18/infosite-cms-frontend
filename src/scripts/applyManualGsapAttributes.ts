import * as cheerio from 'cheerio'

import { getPayloadClient } from './legacyMigrationUtils'

type LayoutBlock = Record<string, unknown> & {
  blockType?: string
  html?: string
}

type AnnotationResult<T = unknown> = {
  changed: boolean
  value: T
}

function setAttr(el: cheerio.Cheerio<any>, name: string, value: string) {
  if (!el.attr(name)) el.attr(name, value)
}

function addClass(el: cheerio.Cheerio<any>, className: string) {
  const classes = new Set((el.attr('class') || '').split(/\s+/).filter(Boolean))
  if (classes.has(className)) return
  classes.add(className)
  el.attr('class', Array.from(classes).join(' '))
}

function removeClass(el: cheerio.Cheerio<any>, className: string) {
  const classes = (el.attr('class') || '').split(/\s+/).filter((item) => item && item !== className)
  if (classes.length) el.attr('class', classes.join(' '))
  else el.removeAttr('class')
}

function cleanHeroTitleMarkup(value: unknown): unknown {
  if (typeof value !== 'string') return value
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<span[^>]*class=["'][^"']*text-blue-highlight[^"']*["'][^>]*>/gi, '')
    .replace(/<\/span>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function annotateHtml(html: string) {
  if (!html.trim()) return html

  const $ = cheerio.load(html, {}, false)

  $('.inner-page-hero .premium-tag, .inner-page-hero .inner-hero-eyebrow').remove()

  $('.section, .insights-main-section, .sd-cases-section, .sd-industries-section, .sd-insights-section, .services-parallax-section').each((_, node) => {
    const el = $(node)
    addClass(el, 'theme-v2-section')
  })

  $('section').each((_, node) => {
    const el = $(node)
    if (el.closest('.inner-page-hero').length > 0) return
    addClass(el, 'theme-v2-section')
  })

  const sectionBands = ['home-v2-dark-band', 'home-v2-blue-band', 'home-v2-purple-band', 'home-v2-image-band']
  $('.theme-v2-section').each((idx, node) => {
    const el = $(node)
    if (el.closest('.inner-page-hero').length > 0) return
    removeClass(el, 'home-v2-dark-band')
    removeClass(el, 'home-v2-section--grid')
    removeClass(el, 'home-v2-blue-band')
    removeClass(el, 'home-v2-purple-band')
    removeClass(el, 'home-v2-image-band')
    if (idx % 2 === 0) addClass(el, 'home-v2-section--grid')
    addClass(el, sectionBands[idx % sectionBands.length])
  })

  $('.insights-toolbar-panel').each((_, node) => {
    addClass($(node), 'theme-v2-toolbar')
  })

  $('.inner-page-hero .text-blue-highlight').each((_, node) => {
    const el = $(node)
    removeClass(el, 'text-blue-highlight')
    addClass(el, 'inner-hero-title-accent')
  })

  $('.html-embed-fullbleed, .html-embed-root, .cms-page-content, .legacy-main-body, .prose-block').each((_, node) => {
    const el = $(node)
    el.removeAttr('data-gsap')
    el.removeAttr('data-gsap-delay')
    el.removeAttr('data-gsap-duration')
    el.removeAttr('data-gsap-hover')
  })

  $('h1, h2, h3, .home-section-title, .sd-section-title, .sd-pane-title, .inner-hero-title').each((idx, node) => {
    const el = $(node)
    addClass(el, 'theme-v2-title')
    setAttr(el, 'data-gsap', 'textReveal')
    setAttr(el, 'data-gsap-delay', String(Math.min(0.08 + idx * 0.02, 0.24)))
  })

  $('.accordion-header, .accordion-header *, .accordion-button, .accordion-button *').each((_, node) => {
    const el = $(node)
    el.removeAttr('data-gsap')
    el.removeAttr('data-gsap-delay')
    el.removeAttr('data-gsap-duration')
    el.removeAttr('data-gsap-hover')
  })

  $('.accordion-item').each((idx, node) => {
    const el = $(node)
    setAttr(el, 'data-gsap', 'cardReveal')
    setAttr(el, 'data-gsap-delay', String(Math.min(0.08 + idx * 0.03, 0.26)))
  })

  $('.sd-eyebrow, .trusted-text, .sd-pane-tag, .card-text').each(
    (idx, node) => {
      const el = $(node)
      addClass(el, 'theme-v2-kicker')
      addClass(el, 'home-v2-kicker')
      setAttr(el, 'data-gsap', 'fadeIn')
      setAttr(el, 'data-gsap-delay', String(Math.min(0.05 + idx * 0.015, 0.24)))
    },
  )

  $('.sd-tl-num').each((idx, node) => {
    const el = $(node)
    removeClass(el, 'theme-v2-kicker')
    removeClass(el, 'home-v2-kicker')
    removeClass(el, 'sd-tl-num')
    addClass(el, 'sd-eyebrow')
    setAttr(el, 'data-gsap', 'fadeIn')
    setAttr(el, 'data-gsap-delay', String(Math.min(0.05 + idx * 0.015, 0.24)))
  })

  $('.sd-pane-lead').each((_, node) => {
    const el = $(node)
    removeClass(el, 'theme-v2-kicker')
    removeClass(el, 'home-v2-kicker')
  })

  $(
    [
      '.card',
      '.impact-card',
      '.testimonial-quote-card',
      '.hero-float-card',
      '.v5-glass-card',
      '.glass-panel',
      '.problem-card',
      '.solution-step',
      '.feature-card',
      '.benefit-card',
      '.use-case-card',
      '.accelerator-card',
      '.platform-card',
      '.glass-blog-card',
      '.glass-blog-card-featured',
      '.partner-box',
      '.sd-tl-card',
      '.sd-case-card',
      '.sd-industry-card',
      '.sd-industry-panel-copy',
      '.sd-industry-panel-visual',
      '.sd-insight-card',
      '.dbl-case-card',
      '.dbl-cert-item',
      '.parallax-card',
    ].join(', '),
  ).each((idx, node) => {
    const el = $(node)
    if (el.hasClass('partner-box')) addClass(el, 'partner-logo-card')
    else if (el.hasClass('v5-glass-card')) addClass(el, 'glass-panel-card')
    else if (el.hasClass('glass-panel')) addClass(el, 'product-glass-card')
    else if (el.hasClass('problem-card')) addClass(el, 'product-problem-card')
    else if (el.hasClass('solution-step')) addClass(el, 'product-solution-card')
    else if (el.hasClass('glass-blog-card') || el.hasClass('glass-blog-card-featured')) addClass(el, 'insight-glass-card')
    else if (el.hasClass('card') && !el.hasClass('content-card')) addClass(el, 'content-card')
    addClass(el, 'theme-v2-card')
    setAttr(el, 'data-gsap', 'cardReveal')
    setAttr(el, 'data-gsap-delay', String(Math.min(idx * 0.04, 0.3)))
    setAttr(el, 'data-gsap-hover', 'lift')
  })

  $('.rounded-4, .rounded-5').each((idx, node) => {
    const el = $(node)
    if (el.is('section, main, img, i, svg, span')) return
    if (el.attr('data-gsap') || el.hasClass('rounded-circle')) return

    const classes = el.attr('class') || ''
    const style = el.attr('style') || ''
    const isLikelyCard =
      /\bp-\d|\bp-md-\d|\bh-100\b|\boverflow-hidden\b|\bd-flex\b/.test(classes) ||
      /background|border|box-shadow|backdrop-filter/i.test(style)

    if (!isLikelyCard) return

    const className = el.hasClass('overflow-hidden') ? 'content-feature-card' : 'content-rounded-card'
    addClass(el, className)
    addClass(el, 'theme-v2-card')
    setAttr(el, 'data-gsap', 'cardReveal')
    setAttr(el, 'data-gsap-delay', String(Math.min(idx * 0.05, 0.3)))
    setAttr(el, 'data-gsap-hover', 'lift')
  })

  $('.v5-btn-primary, .v5-btn-outline, .v5-btn-sm, button[type="submit"]').each((idx, node) => {
    const el = $(node)
    addClass(el, 'motion-cta-button')
    setAttr(el, 'data-gsap', 'scaleIn')
    setAttr(el, 'data-gsap-delay', String(Math.min(0.08 + idx * 0.02, 0.24)))
    setAttr(el, 'data-gsap-hover', 'lift')
  })

  $('.sd-industry-icon-box, .trusted-logos-track > div, .dbl-cert-item img').each((idx, node) => {
    const el = $(node)
    setAttr(el, 'data-gsap', 'scaleIn')
    setAttr(el, 'data-gsap-delay', String(Math.min(idx * 0.03, 0.24)))
  })

  $('.neon-icon-box, .step-number, .case-tech-stack__icon-wrap, .case-study-impact-item__icon').each((idx, node) => {
    const el = $(node)
    setAttr(el, 'data-gsap', 'scaleIn')
    setAttr(el, 'data-gsap-delay', String(Math.min(idx * 0.03, 0.24)))
  })

  $('ul > li, ol > li').each((idx, node) => {
    const el = $(node)
    if (el.parents('[data-gsap]').length > 0) return
    addClass(el, 'content-list-item')
    setAttr(el, 'data-gsap', 'fadeIn')
    setAttr(el, 'data-gsap-delay', String(Math.min(idx * 0.025, 0.24)))
  })

  $('.sd-metric-val, .dbl-metric-val, .stat-number, .counter, [class*="metric-val"]').each((_, node) => {
    const el = $(node)
    setAttr(el, 'data-gsap', 'countUp')
  })

  $('.sd-metrics-bar').each((_, node) => {
    const el = $(node)
    addClass(el, 'theme-v2-section')
    removeClass(el, 'home-v2-section--grid')
    addClass(el, 'home-v2-image-band')
  })
  $('.sd-metric').each((idx, node) => {
    const el = $(node)
    addClass(el, 'theme-v2-card')
    setAttr(el, 'data-gsap', 'scaleIn')
    setAttr(el, 'data-gsap-delay', String(Math.min(0.08 + idx * 0.04, 0.28)))
    setAttr(el, 'data-gsap-hover', 'lift')
  })

  return $.root().html() || html
}

function annotateHtmlValue(value: unknown): AnnotationResult<string> {
  if (typeof value !== 'string') return { changed: false, value: '' }
  const next = annotateHtml(value)
  return { changed: next !== value, value: next }
}

function annotateHtmlFields(value: unknown): AnnotationResult {
  if (Array.isArray(value)) {
    let changed = false
    const next = value.map((item) => {
      const result = annotateHtmlFields(item)
      if (result.changed) changed = true
      return result.value
    })
    return { changed, value: next }
  }

  if (!value || typeof value !== 'object') return { changed: false, value }

  let changed = false
  const source = value as Record<string, unknown>
  const next: Record<string, unknown> = { ...source }

  for (const [key, item] of Object.entries(source)) {
    if (key === 'html' && typeof item === 'string') {
      const result = annotateHtmlValue(item)
      if (result.changed) {
        changed = true
        next[key] = result.value
      }
      continue
    }

    if (Array.isArray(item) || (item && typeof item === 'object')) {
      const result = annotateHtmlFields(item)
      if (result.changed) {
        changed = true
        next[key] = result.value
      }
    }
  }

  return { changed, value: changed ? next : value }
}

function annotateLayout(layout: unknown): AnnotationResult {
  if (!Array.isArray(layout)) return { changed: false, value: layout }

  let changed = false
  const next = layout.map((block) => {
    const item = block as LayoutBlock
    if (item?.blockType === 'hero') {
      const title = cleanHeroTitleMarkup(item.title)
      if (title !== item.title || item.titleIsHtml) {
        changed = true
        return { ...item, title, titleIsHtml: false }
      }
    }

    if (item?.blockType === 'htmlEmbed' && typeof item.html === 'string') {
      const html = annotateHtml(item.html)
      if (html === item.html) return block
      changed = true
      return { ...item, html }
    }

    const result = annotateHtmlFields(block)
    if (result.changed) changed = true
    return result.value
  })

  return { changed, value: next }
}

function countHtmlMotionMarkers(value: unknown): number {
  if (typeof value === 'string') return (value.match(/data-gsap=/g) || []).length
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countHtmlMotionMarkers(item), 0)
  if (!value || typeof value !== 'object') return 0
  return Object.entries(value as Record<string, unknown>).reduce((sum, [key, item]) => {
    if (key === 'html' || Array.isArray(item) || (item && typeof item === 'object')) {
      return sum + countHtmlMotionMarkers(item)
    }
    return sum
  }, 0)
}

async function run() {
  const payload = await getPayloadClient()
  let updated = 0
  let scanned = 0
  const pagesWithoutStoredMotion: string[] = []

  const homePage = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const homeLayout = annotateLayout((homePage as { layout?: unknown }).layout)
  if (homeLayout.changed) {
    await payload.updateGlobal({
      slug: 'homePage',
      data: { layout: homeLayout.value } as never,
    })
    updated += 1
  }

  for (const collection of ['pages', 'services'] as const) {
    const result = await payload.find({
      collection,
      depth: 0,
      limit: 1000,
    })

    for (const doc of result.docs as Array<{ id: string | number; slug?: string | null; layout?: unknown; mainContent?: unknown }>) {
      scanned += 1
      const docLayout = annotateLayout(doc.layout)
      const docMainContent = annotateHtmlFields(doc.mainContent)
      const changed = docLayout.changed || docMainContent.changed

      const markerCount = countHtmlMotionMarkers(docLayout.value) + countHtmlMotionMarkers(docMainContent.value)
      if (collection === 'pages' && markerCount === 0) {
        pagesWithoutStoredMotion.push(doc.slug || String(doc.id))
      }

      if (!changed) continue

      await payload.update({
        collection,
        id: doc.id as never,
        data: {
          layout: docLayout.value,
          mainContent: docMainContent.value,
        } as never,
      })
      updated += 1
    }
  }

  console.log(`Scanned ${scanned} DB documents across pages/services.`)
  console.log(`Updated ${updated} content documents with manual data-gsap attributes.`)
  if (pagesWithoutStoredMotion.length) {
    console.log(`Pages without stored HTML motion markers: ${pagesWithoutStoredMotion.join(', ')}`)
  }
  process.exit(0)
}

void run().catch((error) => {
  console.error(error)
  process.exit(1)
})
