import { layoutHasBlockType } from '@/lib/layoutRegistry'
import { buildPublishedPostsByTagIdsWhere, resolveBlogTagIds } from '@/lib/blogTagFilter'
import { resolveBlogPostImageUrl, resolveCaseStudyCoverUrl } from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

type AnyDoc = Record<string, any>

function esc(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function text(value: unknown): string {
  return String(value || '').trim()
}

function slugify(value: string): string {
  return text(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function ensureHtmlBlock(label: string, html: string) {
  return {
    blockType: 'htmlEmbed',
    label,
    blockName: label,
    html,
    fullBleed: true,
  }
}

function implIconByTitle(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('data') || t.includes('analytics') || t.includes('insight') || t.includes('lake')) return 'bi-bar-chart-line-fill'
  if (t.includes('cloud') || t.includes('infrastructure') || t.includes('platform')) return 'bi-cloud-fill'
  if (t.includes('security') || t.includes('risk') || t.includes('compliance') || t.includes('governance')) return 'bi-shield-lock-fill'
  if (t.includes('ai') || t.includes('ml') || t.includes('genai') || t.includes('automation')) return 'bi-robot'
  if (t.includes('mobile') || t.includes('app')) return 'bi-phone-fill'
  if (t.includes('web') || t.includes('digital') || t.includes('experience') || t.includes('ui') || t.includes('ux')) return 'bi-window-stack'
  if (t.includes('devops') || t.includes('delivery') || t.includes('engineering')) return 'bi-gear-wide-connected'
  if (t.includes('integration') || t.includes('api')) return 'bi-diagram-3-fill'
  if (t.includes('network')) return 'bi-diagram-3'
  return 'bi-cpu-fill'
}

function navigatorHtmlFromItems(title: string, items: Array<{ title: string; body: string }>): string {
  const timelineItems = items
    .slice(0, 8)
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0')
      const caseStudyHref = `/case-studies?service=${slugify(item.title)}`
      const statA = `${(idx + 2) * 10}%`
      const statB = `${(idx + 1) * 2}x`
      const statC = `${(idx + 2) * 4}+`
      const card = `<div class="impl-pane sd-tl-card ${
        idx === 0 ? 'active' : ''
      }" role="tabpanel" id="impl-panel-${idx}" aria-labelledby="impl-tab-${idx}" data-impl-index="${idx}" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.06, 0.3)}" data-gsap-hover="lift">
        <div class="sd-tl-card-layout row g-4 align-items-stretch">
          <div class="col-lg-7 sd-tl-main">
            <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">${num} — ${esc(item.title)}</span>
            <h3 class="sd-pane-title mb-2" data-gsap="textReveal" data-gsap-delay="0.1">${esc(item.title)}</h3>
            ${item.body ? `<p class="sd-pane-lead mb-3" data-gsap="fadeIn" data-gsap-delay="0.16">${esc(item.body)}</p>` : ''}
            <div class="sd-quick-links">
              <span class="sd-quick-links-label">Quick Links</span>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <a href="#capabilities" class="sd-quick-link">Capabilities</a>
                <a href="#outcomes" class="sd-quick-link">Outcomes</a>
                <a href="${caseStudyHref}" class="sd-quick-link">Case Studies</a>
              </div>
            </div>
          </div>
          <div class="col-lg-5 sd-tl-side">
            <h4 class="sd-outcomes-title mb-0">Outcome Snapshot</h4>
            <p class="sd-outcomes-copy mb-0">Business impact delivered through measurable engineering outcomes and repeatable delivery accelerators.</p>
            <div class="sd-outcome-stats">
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statA}</span><span class="sd-outcome-label">Faster Delivery</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statB}</span><span class="sd-outcome-label">Productivity Gain</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statC}</span><span class="sd-outcome-label">Key Outcomes</span></div>
            </div>
            <a href="${caseStudyHref}" class="sd-case-link mt-3">View Related Case Studies <i class="bi bi-arrow-right ms-1"></i></a>
          </div>
        </div>
      </div>`
      const dotIcon = implIconByTitle(item.title)
      const dot = `<div class="sd-tl-axis">
        <button type="button" class="service-stream-btn sd-tl-dot ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${
          idx === 0 ? 'true' : 'false'
        }" data-impl-index="${idx}" id="impl-tab-${idx}" aria-label="${esc(item.title)}"><i class="bi ${dotIcon}" aria-hidden="true"></i></button>
      </div>`
      return `<div class="sd-tl-item">${dot}${card}</div>`
    })
    .join('\n')

  return `<section id="capabilities" class="sd-capabilities section-enterprise-services">
  <div class="container">
    <div class="sd-cap-header">
      <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Our Approach</span>
      <h2 class="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.1">${esc(title)}</h2>
    </div>
    <div class="sd-timeline" role="tablist" aria-label="Capability areas">
      <div class="sd-tl-line-track" aria-hidden="true"><div class="sd-tl-line-fill"></div></div>
      ${timelineItems}
    </div>
  </div>
</section>`
}

function replaceFirstByLabels(layout: AnyDoc[], labels: string[], nextBlock: AnyDoc): AnyDoc[] {
  const idx = layout.findIndex((b) => labels.includes(String(b?.label || b?.blockName || '')))
  if (idx >= 0) {
    const copy = [...layout]
    copy[idx] = nextBlock
    return copy
  }
  return [...layout, nextBlock]
}

function findBlockByLabels(layout: AnyDoc[], labels: string[]): AnyDoc | null {
  return layout.find((b) => labels.includes(String(b?.label || b?.blockName || ''))) || null
}

function parseBulletLines(raw: unknown): string[] {
  return String(raw || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
}

function caseStudiesSectionHtml(
  title: string,
  items: AnyDoc[],
  ctaLabel = 'View All Case Studies',
  ctaHref = '/case-studies',
): string {
  const cards = items
    .map((item) => {
      const href = `/case-studies/${esc(text(item.slug))}`
      const heading = esc(text(item.title) || 'Case Study')
      const tag = esc(text(item.industry) || 'Case Study')
      const image =
        resolveCaseStudyCoverUrl(item) ||
        resolvePublicAssetUrl('/legacy/images/placeholders/mega-card-placeholder.svg')
      return `<div class="col-md-4 d-flex">
  <article class="sd-case-card w-100 position-relative" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
    <div class="sd-case-image">
      <img src="${esc(image)}" alt="${heading}" width="640" height="360" loading="lazy" />
      <div class="sd-case-image-overlay"></div>
    </div>
    <div class="sd-case-body">
      <span class="sd-case-tag">${tag}</span>
      <h3 class="sd-case-title">${heading}</h3>
      <a href="${href}" class="sd-case-cta stretched-link">Read Full Story <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
    </div>
  </article>
</div>`
    })
    .join('\n')

  return `<section id="outcomes" class="sd-cases-section">
  <div class="container">
    <div class="row align-items-end sd-section-header mb-0">
      <div class="col-lg-7">
        <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Client Impact</span>
        <h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">${esc(title)}</h2>
      </div>
      <div class="col-lg-5 text-lg-end mt-3 mt-lg-0">
        <a href="${esc(ctaHref)}" class="v5-btn-outline text-decoration-none motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">
          ${esc(ctaLabel)} <i class="bi bi-arrow-right ms-2"></i>
        </a>
      </div>
    </div>
    <div class="row g-4 mt-4 align-items-stretch">${cards}</div>
  </div>
</section>`
}

function industrySectionHtml(
  title: string,
  subtitle: string,
  items: AnyDoc[],
  options: {
    panelTag?: string
    panelTitle?: string
    panelLead?: string
    bullets?: string[]
    ctaLabel?: string
    ctaHref?: string
  } = {},
): string {
  const industryCatalog = [
    { id: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
    { id: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
    { id: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
    { id: 'automotive', label: 'Automotive', icon: 'bi-car-front-fill' },
    { id: 'retail', label: 'Supply Chain', icon: 'bi-truck' },
    { id: 'fintech', label: 'Fintech', icon: 'bi-bank' },
  ] as const

  function mapIndustryId(raw: string): (typeof industryCatalog)[number]['id'] | null {
    const s = raw.toLowerCase()
    if (s.includes('health')) return 'healthcare'
    if (s.includes('auto')) return 'automotive'
    if (s.includes('fin')) return 'fintech'
    if (s.includes('retail') || s.includes('supply')) return 'retail'
    if (s.includes('manuf')) return 'manufacturing'
    if (s.includes('media') || s.includes('entertain')) return 'media'
    return null
  }

  const dynamicIds = items
    .map((item) => mapIndustryId(text(item.industry)))
    .filter((v): v is (typeof industryCatalog)[number]['id'] => Boolean(v))
  const idSet = new Set(dynamicIds)
  for (const entry of industryCatalog) {
    if (idSet.size >= 6) break
    idSet.add(entry.id)
  }
  const ordered = industryCatalog.filter((entry) => idSet.has(entry.id))

  const cards = ordered
    .map(
      (entry, idx) => `<button type="button" data-industry-id="${entry.id}" class="sd-industry-card" data-gsap="scaleIn" data-gsap-delay="${Math.min(idx * 0.04, 0.24)}" data-gsap-hover="lift">
        <div class="sd-industry-icon-box"><i class="bi ${entry.icon}" aria-hidden="true"></i></div>
        <span class="sd-industry-name">${entry.label}</span>
      </button>`,
    )
    .join('\n')

  const bullets = items
    .flatMap((item) => [text(item.outcome), text(item.excerpt)])
    .filter(Boolean)
    .slice(0, 4)
  const paddedBullets = [...(options.bullets?.length ? options.bullets : bullets)]
  while (paddedBullets.length < 4) {
    paddedBullets.push('Outcome-led roadmaps aligned to business KPIs.')
  }
  const panelTag = esc(options.panelTag || 'Industry blueprint')
  const panelTitle = esc(options.panelTitle || 'Tailored solutions aligned to business outcomes')
  const panelLead = esc(
    options.panelLead || 'Use the tabs above to view sector-specific focus areas and implementation themes.',
  )
  const ctaLabel = esc(options.ctaLabel || 'Explore All Industries')
  const ctaHref = esc(options.ctaHref || '/industries')

  return `<section class="sd-industries-section">
  <div class="container position-relative z-1">
    <div class="row align-items-end sd-section-header mb-4">
      <div class="col-lg-7">
        <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">${esc(title)}</span>
        <h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">${esc(subtitle)}</h2>
      </div>
      <div class="col-lg-5 text-lg-end mt-3 mt-lg-0">
        <a href="${ctaHref}" class="v5-btn-outline text-decoration-none motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">
          <span class="v5-btn-label">${ctaLabel}</span> <i class="bi bi-arrow-right ms-2"></i>
        </a>
      </div>
    </div>
    <div class="sd-industry-grid">${cards}</div>
    <div class="sd-industry-bullets">
      <div class="sd-industry-tab-panel">
        <div class="sd-industry-panel-copy" data-gsap="cardReveal" data-gsap-delay="0.08">
          <span class="sd-pane-tag" data-gsap="fadeIn" data-gsap-delay="0.05">${panelTag}</span>
          <h3 class="sd-pane-title" data-gsap="textReveal" data-gsap-delay="0.1">${panelTitle}</h3>
          <p class="sd-pane-lead" data-gsap="fadeIn" data-gsap-delay="0.16">${panelLead}</p>
          <div class="row g-4">
            <div class="col-lg-6">
              <ul class="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.2">
                <li><span class="sd-bullet-dot"></span>${esc(paddedBullets[0] || '')}</li>
                <li><span class="sd-bullet-dot"></span>${esc(paddedBullets[1] || '')}</li>
              </ul>
            </div>
            <div class="col-lg-6">
              <ul class="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.24">
                <li><span class="sd-bullet-dot"></span>${esc(paddedBullets[2] || '')}</li>
                <li><span class="sd-bullet-dot"></span>${esc(paddedBullets[3] || '')}</li>
              </ul>
            </div>
          </div>
        </div>
        <aside class="sd-industry-panel-visual" data-gsap="scaleIn" data-gsap-delay="0.16">
          <img src="${resolvePublicAssetUrl('/legacy/images/page-bg.svg')}" alt="" loading="lazy" />
        </aside>
      </div>
    </div>
  </div>
</section>`
}

function knowledgeHubEmptyHtml(title: string, ctaLabel = 'All Articles', ctaHref = '/blogs'): string {
  return `<section class="sd-insights-section">
  <div class="container">
    <div class="row align-items-end sd-section-header mb-0">
      <div class="col-lg-8">
        <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Knowledge Hub</span>
        <h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">${esc(title)}</h2>
      </div>
      <div class="col-lg-4 text-lg-end mt-3 mt-lg-0">
        <a href="${esc(ctaHref)}" class="v5-btn-outline text-decoration-none motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">
          ${esc(ctaLabel)} <i class="bi bi-arrow-right ms-2"></i>
        </a>
      </div>
    </div>
    <div class="row g-4 mt-4">
      <div class="col-12">
        <p class="text-white-50 mb-0">No published articles match the selected tags yet. Assign matching tags on blog posts or clear the tag filter to show latest posts.</p>
      </div>
    </div>
  </div>
</section>`
}

function knowledgeHubHtml(
  title: string,
  items: AnyDoc[],
  ctaLabel = 'All Articles',
  ctaHref = '/blogs',
): string {
  const cards = items
    .map((post) => {
      const href = `/blogs/${esc(text(post.slug))}`
      const heading = esc(text(post.title) || 'Insight')
      const badge = esc(text(post.category || 'Insights'))
      const image = resolveBlogPostImageUrl(post) || ''
      return `<div class="col-md-4 d-flex">
  <article class="sd-insight-card w-100 position-relative" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
    ${image ? `<div class="sd-insight-image"><img src="${esc(image)}" alt="${heading}" loading="lazy" /></div>` : ''}
    <div class="sd-insight-body">
      <span class="sd-insight-badge">${badge}</span>
      <h3 class="sd-insight-title">${heading}</h3>
      <a href="${href}" class="sd-insight-cta stretched-link">Read Article <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
    </div>
  </article>
</div>`
    })
    .join('\n')

  return `<section class="sd-insights-section">
  <div class="container">
    <div class="row align-items-end sd-section-header mb-0">
      <div class="col-lg-8">
        <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Knowledge Hub</span>
        <h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">${esc(title)}</h2>
      </div>
      <div class="col-lg-4 text-lg-end mt-3 mt-lg-0">
        <a href="${esc(ctaHref)}" class="v5-btn-outline text-decoration-none motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">
          ${esc(ctaLabel)} <i class="bi bi-arrow-right ms-2"></i>
        </a>
      </div>
    </div>
    <div class="row g-4 mt-4 align-items-stretch">${cards}</div>
  </div>
</section>`
}

function applyCaseFilter(items: AnyDoc[], by: string, value: string): AnyDoc[] {
  if (!value) return items
  const q = value.toLowerCase()
  return items.filter((x) => {
    if (by === 'industry') return text(x.industry).toLowerCase().includes(q)
    if (by === 'outcome') return text(x.outcome).toLowerCase().includes(q)
    if (by === 'title') return text(x.title).toLowerCase().includes(q)
    return true
  })
}

function applyBlogFilter(items: AnyDoc[], by: string, value: string): AnyDoc[] {
  if (!value) return items
  const q = value.toLowerCase()
  return items.filter((x) => {
    if (by === 'category') return text(x.category).toLowerCase().includes(q)
    if (by === 'title') return text(x.title).toLowerCase().includes(q)
    if (by === 'tagSlug') {
      const tags = Array.isArray(x.tags) ? x.tags : []
      return tags.some((t) => typeof t === 'object' && text(t.slug).toLowerCase() === q)
    }
    return true
  })
}

export async function withDynamicInnerSections(page: AnyDoc, payload: any): Promise<AnyDoc> {
  const layout = Array.isArray(page.layout) ? [...page.layout] : []
  if (!layout.length) return page
  const cfg = (page.dynamicSections || {}) as AnyDoc

  const clientImpactEnabled = cfg.clientImpactEnabled !== false
  const industryFocusEnabled = cfg.industryFocusEnabled !== false
  const knowledgeHubEnabled = cfg.knowledgeHubEnabled !== false

  const slugStr = String(page.slug || '')
  const approachUseCms = cfg.approachUseCmsContent === true
  const hasApproachV2Embed = layout.some(
    (b) =>
      String(b?.html || '').includes('sd-approach-v2') || String(b?.html || '').includes('sd-approach-v2-inner-tabs'),
  )
  const skipCapabilityNavigator =
    slugStr.endsWith('-v2') ||
    hasApproachV2Embed ||
    approachUseCms ||
    layoutHasBlockType(layout, 'approachV2')

  const hasTimeline = layout.some((b) => {
    const html = String(b?.html || '')
    return html.includes('sd-timeline') || String(b?.label || b?.blockName || '') === 'Capability navigator'
  })
  if (!hasTimeline && !skipCapabilityNavigator) {
    const firstCardGrid = layout.find((b) => b?.blockType === 'cardGrid' && Array.isArray(b?.cards))
    const cards = Array.isArray(firstCardGrid?.cards) ? firstCardGrid.cards : []
    const mapped = cards
      .map((card: AnyDoc) => ({ title: text(card.title), body: text(card.description || card.body || '') }))
      .filter((item: { title: string; body: string }) => item.title)
    if (mapped.length >= 3) {
      const nav = ensureHtmlBlock(
        'Capability navigator',
        navigatorHtmlFromItems(text(cfg.navigatorTitle || page.title || 'Delivery blueprint'), mapped),
      )
      layout.push(nav)
    }
  }

  const caseRes = await payload.find({
    collection: 'caseStudies',
    limit: 60,
    sort: ['-publishedAt', '-createdAt'],
    depth: 0,
  })
  const allCases = Array.isArray(caseRes.docs) ? caseRes.docs : []

  if (clientImpactEnabled && !layoutHasBlockType(layout, 'caseStudiesRow')) {
    const filtered = applyCaseFilter(allCases, text(cfg.caseStudyFilterBy || 'none'), text(cfg.caseStudyFilterValue || ''))
    const selected = filtered.slice(0, 3)
    if (selected.length) {
      const html = caseStudiesSectionHtml(
        text(cfg.clientImpactTitle || 'Client Impact'),
        selected,
        text(cfg.clientImpactCtaLabel || 'View All Case Studies'),
        text(cfg.clientImpactCtaHref || '/case-studies'),
      )
      const block = ensureHtmlBlock('Client Impact', html)
      const labels = ['Client Impact', 'Case studies', 'Legacy case studies']
      const next = replaceFirstByLabels(layout, labels, block)
      layout.splice(0, layout.length, ...next)
    }
  }

  if (industryFocusEnabled && !layoutHasBlockType(layout, 'industryFocus')) {
    const industryLabels = ['Industry Focus', 'Industry solutions', 'Legacy industries']
    const existingIndustry = findBlockByLabels(layout, industryLabels)
    const existingHtml =
      existingIndustry?.blockType === 'htmlEmbed' ? String(existingIndustry.html || '').trim() : ''
    // Prefer CMS htmlEmbed (prod interactive markup). Only generate a fallback when
    // editors explicitly opt out, or there is no substantial industry HTML yet.
    // Do NOT treat sd-industry-grid markup as "generated" — that is also the prod shape.
    const useCmsIndustry =
      cfg.industryFocusUseCmsContent === true ||
      (cfg.industryFocusUseCmsContent !== false && existingHtml.length > 200)

    if (!useCmsIndustry) {
      const filtered = applyCaseFilter(allCases, text(cfg.industryFilterBy || 'none'), text(cfg.industryFilterValue || ''))
      const byIndustry = new Map<string, AnyDoc>()
      for (const item of filtered) {
        const key = text(item.industry).toLowerCase() || text(item.slug)
        if (!byIndustry.has(key)) byIndustry.set(key, item)
        if (byIndustry.size >= 6) break
      }
      const selected = Array.from(byIndustry.values())
      if (selected.length) {
        const html = industrySectionHtml(
          text(cfg.industryFocusTitle || 'Industry Focus'),
          text(cfg.industryFocusSubtitle || 'Tailored Solutions'),
          selected,
          {
            panelTag: text(cfg.industryPanelTag || 'Industry blueprint'),
            panelTitle: text(cfg.industryPanelTitle || 'Tailored solutions aligned to business outcomes'),
            panelLead: text(
              cfg.industryPanelLead ||
                'Use the tabs above to view sector-specific focus areas and implementation themes.',
            ),
            bullets: parseBulletLines(cfg.industryPanelBullets),
            ctaLabel: text(cfg.industryCtaLabel || 'Explore All Industries'),
            ctaHref: text(cfg.industryCtaHref || '/industries'),
          },
        )
        const block = ensureHtmlBlock('Industry Focus', html)
        const next = replaceFirstByLabels(layout, industryLabels, block)
        layout.splice(0, layout.length, ...next)
      }
    }
  }

  if (knowledgeHubEnabled && !layoutHasBlockType(layout, 'knowledgeHub')) {
    const hubTagIds = resolveBlogTagIds(cfg.knowledgeHubTags)
    let selected: AnyDoc[] = []

    if (hubTagIds.length) {
      const taggedPostsRes = await payload.find({
        collection: 'blogPosts',
        where: buildPublishedPostsByTagIdsWhere(hubTagIds),
        sort: '-publishedAt',
        limit: 3,
        depth: 1,
      })
      selected = Array.isArray(taggedPostsRes.docs) ? taggedPostsRes.docs : []
    } else {
      const postsRes = await payload.find({
        collection: 'blogPosts',
        where: { status: { equals: 'published' } },
        sort: '-publishedAt',
        limit: 60,
        depth: 1,
      })
      const posts = Array.isArray(postsRes.docs) ? postsRes.docs : []
      const filtered = applyBlogFilter(posts, text(cfg.knowledgeHubFilterBy || 'none'), text(cfg.knowledgeHubFilterValue || ''))
      selected = filtered.slice(0, 3)
    }

    const hubTitle = text(cfg.knowledgeHubTitle || 'Latest blogs and expert perspectives')
    const hubCtaLabel = text(cfg.knowledgeHubCtaLabel || 'All Articles')
    const hubCtaHref = text(cfg.knowledgeHubCtaHref || '/blogs')

    if (selected.length) {
      const html = knowledgeHubHtml(hubTitle, selected, hubCtaLabel, hubCtaHref)
      const block = ensureHtmlBlock('Knowledge Hub', html)
      const labels = ['Knowledge Hub', 'Insights']
      const next = replaceFirstByLabels(layout, labels, block)
      layout.splice(0, layout.length, ...next)
    } else if (hubTagIds.length) {
      const html = knowledgeHubEmptyHtml(hubTitle, hubCtaLabel, hubCtaHref)
      const block = ensureHtmlBlock('Knowledge Hub', html)
      const labels = ['Knowledge Hub', 'Insights']
      const next = replaceFirstByLabels(layout, labels, block)
      layout.splice(0, layout.length, ...next)
    }
  }

  return { ...page, layout }
}
