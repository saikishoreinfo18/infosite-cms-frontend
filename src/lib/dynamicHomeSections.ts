import {
  hydrateHomeStructuredBlock,
  mergeGlobalUniqueIpIntoBlock,
  type HomeResources,
} from '@/lib/homeStructuredHydration'
import { layoutHasHomeStructuredBlock } from '@/lib/homeBlockTypes'
import {
  resolveBlogPostImageUrl,
  resolveCaseStudyCoverUrl,
  resolveMediaURL,
  resolveWhitepaperCoverUrl,
} from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

type AnyDoc = Record<string, unknown>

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

function postImage(post: AnyDoc): string {
  return resolveBlogPostImageUrl(post) || ''
}

function caseImage(item: AnyDoc, fallback: string): string {
  return resolveCaseStudyCoverUrl(item) || resolvePublicAssetUrl(fallback)
}

function paperImage(item: AnyDoc, fallback: string): string {
  return resolveWhitepaperCoverUrl(item) || resolvePublicAssetUrl(fallback)
}

function homeImpactResourcesSectionHtml(resources: HomeResources): string {
  const featured = resources.caseStudy
  const blog = resources.blog
  const useCase = resources.useCase
  const whitepaper = resources.whitepaper

  const featuredTitle = esc(text(featured?.title) || 'AI Interview Agent Cuts Workload by 40%')
  const featuredExcerpt = esc(
    text(featured?.excerpt) ||
      'Simplify database management with AWS RDS. We deliver secure, scalable, and cost-efficient relational database solutions with automated backups, performance optimization, and AI-powered insights.',
  )
  const featuredHref = featured ? `/case-studies/${esc(text(featured.slug))}` : '/case-studies'
  const featuredMetric = esc(text(featured?.outcome) || 'Workload -40%')
  const featuredImage = featured
    ? esc(caseImage(featured, '/legacy/images/figma-home/impact-card-main.jpg'))
    : esc(resolvePublicAssetUrl('/legacy/images/figma-home/impact-card-main.jpg'))

  const blogTitle = esc(text(blog?.title) || 'Data Platform Modernization Delays: 5 Risks for Modern Enterprises')
  const blogExcerpt = esc(
    text(blog?.excerpt) ||
      'Legacy data platforms slow AI adoption, increase costs and limit scalability. Explore key risks of delaying modernization and how lakehouse architectures solve them.',
  )
  const blogHref = blog ? `/blogs/${esc(text(blog.slug))}` : '/blogs'
  const blogImage = blog
    ? esc(postImage(blog) || resolvePublicAssetUrl('/legacy/images/figma-home/impact-card-top.jpg'))
    : esc(resolvePublicAssetUrl('/legacy/images/figma-home/impact-card-top.jpg'))

  const useCaseTitle = esc(text(useCase?.title) || 'Corporate Travel Meets Convenience')
  const useCaseExcerpt = esc(
    text(useCase?.outcome) ||
      text(useCase?.excerpt) ||
      'One-click, policy-compliant flight booking with 70% faster turnaround',
  )
  const useCaseHref = useCase ? `/case-studies/${esc(text(useCase.slug))}` : '/case-studies'
  const useCaseImage = useCase
    ? esc(caseImage(useCase, '/legacy/images/figma-home/impact-card-small-1.jpg'))
    : esc(resolvePublicAssetUrl('/legacy/images/figma-home/impact-card-small-1.jpg'))

  const paperTitle = esc(text(whitepaper?.title) || 'AI Intelligence Advancing Better Health')
  const paperExcerpt = esc(
    text(whitepaper?.excerpt) || 'AI transforms healthcare with data, automation, and smart analytics.',
  )
  const paperHref = whitepaper ? `/whitepapers/${esc(text(whitepaper.slug))}` : '/whitepapers'
  const paperImageSrc = whitepaper
    ? esc(paperImage(whitepaper, '/legacy/images/figma-home/impact-card-small-2.jpg'))
    : esc(resolvePublicAssetUrl('/legacy/images/figma-home/impact-card-small-2.jpg'))

  return `<!-- IMPACT / RESOURCES — dark Figma -->
<div class="py-5 position-relative impact-section" data-home-impact-section>
    <style>
        .impact-section .impact-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 1.5rem !important;
            transition: transform 0.4s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .impact-section .impact-card:hover {
            transform: translateY(-4px);
            border-color: rgba(78, 143, 255, 0.35);
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
        }
        .impact-section .impact-pill-outline {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: #e2e8f0;
            border-radius: 999px;
            padding: 4px 14px;
            font-size: 0.78rem;
            font-weight: 600;
            letter-spacing: 0.5px;
            background: rgba(255, 255, 255, 0.03);
        }
        .impact-section .impact-metric {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: #3B96FF;
            font-weight: 700;
            font-size: 0.85rem;
        }
        .impact-section .text-white-50 {
            color: rgba(255, 255, 255, 0.9) !important;
        }
        .impact-section .impact-grid {
            row-gap: 1.5rem;
        }
        @media (min-width: 992px) {
            .impact-section .impact-grid {
                display: flex;
                align-items: stretch;
                flex-wrap: nowrap;
                column-gap: 0;
            }
            .impact-section .impact-col-left {
                flex: 0 0 50%;
                max-width: 50%;
            }
            .impact-section .impact-col-right {
                flex: 0 0 50%;
                max-width: 50%;
            }
        }
        .impact-section .impact-inline-link {
            color: #60a5fa;
            font-weight: 700;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            transition: gap 0.25s ease;
        }
        .impact-section .impact-inline-link:hover { gap: 10px; color: #93c5fd; }
    </style>
    <div class="container position-relative z-2">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-5">
            <div class="mb-4 mb-md-0">
                <span class="badge rounded-pill mb-3 px-3 py-2 fw-medium bg-transparent" style="letter-spacing: 0.5px; border: 1px solid #3B96FF; color: #3B96FF;">RESOURCES</span>
                <h2 class="home-section-title display-3 mb-0" data-gsap="textReveal" data-gsap-delay="0.08">Impact That Matters</h2>
            </div>
        </div>

        <div class="row g-4 align-items-stretch mt-3 impact-grid">
            <div class="col-md-6 impact-col-left">
                <div class="card impact-card h-100 overflow-hidden border-0 shadow-lg" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="impact-img impact-img-main border-0"><img src="${featuredImage}" alt="${featuredTitle}" class="impact-img-photo" loading="lazy" decoding="async" /></div>
                    <div class="card-body p-4 p-md-4 d-flex flex-column justify-content-between">
                        <div>
                            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                                <span class="impact-pill-outline">Case study</span>
                                <span class="impact-metric">
                                    <i class="bi bi-graph-down-arrow" aria-hidden="true"></i>
                                    ${featuredMetric}
                                </span>
                            </div>
                            <h3 class="fw-bold text-white mb-3">${featuredTitle}</h3>
                            <p class="text-white-50 mb-4 small">${featuredExcerpt}</p>
                        </div>
                        <a href="${featuredHref}" class="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button align-self-start">Explore the Impact</a>
                    </div>
                </div>
            </div>

            <div class="col-md-6 d-flex flex-column gap-4 impact-col-right">
                <div class="card impact-card overflow-hidden border-0 shadow-lg" style="min-height: 200px;" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="row g-0 h-100 align-items-stretch">
                        <div class="col-sm-5 position-relative" style="min-height: 200px;">
                            <img src="${blogImage}" class="w-100 h-100 object-fit-cover" style="position: absolute; inset: 0; object-position: top center;" alt="${blogTitle}" loading="lazy" decoding="async" />
                        </div>
                        <div class="col-sm-7">
                            <div class="p-4 p-md-4 d-flex flex-column justify-content-center h-100">
                                <span class="impact-pill-outline mb-2 align-self-start">Blog</span>
                                <h4 class="fw-bolder text-white mb-2">${blogTitle}</h4>
                                <p class="text-white-50 small mb-3 lh-sm">${blogExcerpt}</p>
                                <a href="${blogHref}" class="impact-inline-link" data-home-blog-featured>Keep Reading <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row g-4 flex-grow-1">
                    <div class="col-6 col-sm-6">
                        <div class="card impact-card h-100 d-flex flex-column border-0 overflow-hidden shadow-lg" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                            <div class="impact-img impact-img-small impact-img-small-1"><img src="${useCaseImage}" alt="${useCaseTitle}" class="impact-img-photo" loading="lazy" decoding="async" /></div>
                            <div class="card-body p-3 p-md-4 d-flex flex-column">
                                <span class="impact-pill-outline mb-2 align-self-start">Use Case</span>
                                <h6 class="fw-bold text-white mb-2 lh-base">${useCaseTitle}</h6>
                                <p class="text-white-50 small mb-3" style="font-size: 0.82rem;">${useCaseExcerpt}</p>
                                <a href="${useCaseHref}" class="impact-inline-link small mt-auto">Explore Our Approach <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                            </div>
                        </div>
                    </div>

                    <div class="col-6 col-sm-6">
                        <div class="card impact-card h-100 d-flex flex-column border-0 overflow-hidden shadow-lg" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                            <div class="impact-img impact-img-small impact-img-small-2"><img src="${paperImageSrc}" alt="${paperTitle}" class="impact-img-photo" loading="lazy" decoding="async" /></div>
                            <div class="card-body p-3 p-md-4 d-flex flex-column">
                                <span class="impact-pill-outline mb-2 align-self-start">Whitepaper</span>
                                <h6 class="fw-bold text-white mb-2 lh-base">${paperTitle}</h6>
                                <p class="text-white-50 small mb-3" style="font-size: 0.82rem;">${paperExcerpt}</p>
                                <a href="${paperHref}" class="impact-inline-link small mt-auto">Download <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>`
}

function homeInsightsSectionHtml(posts: AnyDoc[]): string {
  const featured = posts[0]
  const side = posts.slice(1, 3)
  const featuredTitle = esc(text(featured?.title) || 'Latest insight')
  const featuredExcerpt = esc(text(featured?.excerpt) || 'Explore expert perspectives on AI, cloud, and digital transformation.')
  const featuredHref = featured ? `/blogs/${esc(text(featured.slug))}` : '/blogs'
  const featuredImage = featured
    ? postImage(featured)
    : resolvePublicAssetUrl('/legacy/images/figma-home/insights-featured.jpg')
  const featuredCategory = esc(text(featured?.category) || 'Blog')

  const sideCards = side
    .map((post) => {
      const href = `/blogs/${esc(text(post.slug))}`
      const title = esc(text(post.title) || 'Insight')
      const excerpt = esc(text(post.excerpt) || '')
      const category = esc(text(post.category) || 'Blog')
      return `                <div class="col-12">
                        <div class="rounded-5 h-100 p-4 p-md-4 d-flex flex-column content-rounded-card home-insights-side-card" style="background: #161616; border: 1px solid rgba(255,255,255,0.1);" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                            <span class="badge rounded-pill v5-badge-outline mb-4 align-self-start">${category}</span>
                            <h4 class="fw-bold text-white mb-3 lh-base">${title}</h4>
                            <p class="text-white-50 small mb-4 flex-grow-1">${excerpt}</p>
                            <a href="${href}" class="mt-auto fw-bold small text-decoration-none" style="color: #3B96FF;">Keep Reading &rarr;</a>
                        </div>
                    </div>`
    })
    .join('\n')

  const sideColumn =
    side.length > 0
      ? `            <div class="col-lg-6">
                <div class="row g-4 h-100">
${sideCards}
                </div>
            </div>`
      : ''

  return `<!-- INSIGHTS & RESOURCES / WHITEPAPERS — Figma (blog cards hydrated at runtime via data-home-insights-section) -->
<div class="py-5" data-home-insights-section>
    <div class="container py-4">
        <div class="mb-5 text-start">
            <span class="badge rounded-pill mb-3 px-3 py-2 fw-medium bg-transparent" style="letter-spacing: 0.5px; border: 1px solid #3B96FF; color: #3B96FF;">INSIGHTS &amp; RESOURCES</span>
            <h2 class="home-section-title display-3 mt-2 text-white" data-gsap="textReveal" data-gsap-delay="0.08">Latest Insights &amp; Resources</h2>
            <p class="mt-2 text-white-50 fs-5">Explore our expert insights on AI, Cloud, and Digital Transformation</p>
        </div>
        
        <div class="row g-4 align-items-stretch">
            <div class="col-lg-6">
                <div class="rounded-5 h-100 p-4 p-md-5 content-rounded-card home-insights-featured-card" style="background: #161616; border: 1px solid rgba(255,255,255,0.1);" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="d-flex flex-column gap-3 h-100">
                        <span class="badge rounded-pill v5-badge-outline align-self-start mb-1">${featuredCategory}</span>
                        <div class="home-insights-featured-media rounded-3 shadow-lg overflow-hidden position-relative flex-shrink-0" style="border: 1px solid rgba(255,255,255,0.2);">
                            <img src="${esc(featuredImage)}" class="w-100 object-fit-cover home-insights-featured-img" alt="${featuredTitle}">
                        </div>
                        <div class="home-insights-featured-body d-flex flex-column flex-grow-1">
                            <h3 class="fw-bold text-white mb-3 fs-2 home-insights-featured-title">${featuredTitle}</h3>
                            <p class="text-white-50 small mb-4 lh-base flex-grow-1 home-insights-featured-excerpt">${featuredExcerpt}</p>
                            <a href="${featuredHref}" class="v5-btn-outline text-decoration-none w-100 motion-cta-button home-insights-featured-cta flex-shrink-0">Keep Reading</a>
                        </div>
                    </div>
                </div>
            </div>
${sideColumn}
        </div>
    </div>
</div>`
}

function replaceImpactSection(html: string, sectionHtml: string): string {
  const startMarkers = ['<!-- IMPACT / RESOURCES', 'data-home-impact-section', 'Impact That Matters']
  const endMarker = '<!-- TECH PARTNERS'
  const startIdx = startMarkers.reduce((best, marker) => {
    const idx = html.indexOf(marker)
    if (idx < 0) return best
    return best < 0 ? idx : Math.min(best, idx)
  }, -1)
  if (startIdx < 0) return html
  const endIdx = html.indexOf(endMarker, startIdx)
  if (endIdx < 0) return html
  return html.slice(0, startIdx) + sectionHtml + '\n\n' + html.slice(endIdx)
}

function replaceInsightsSection(html: string, sectionHtml: string): string {
  const startMarkers = [
    '<!-- INSIGHTS & RESOURCES',
    'data-home-insights-section',
    'Latest Insights &amp; Resources',
  ]
  const endMarker = '<!-- TESTIMONIALS'
  const startIdx = startMarkers.reduce((best, marker) => {
    const idx = html.indexOf(marker)
    if (idx < 0) return best
    return best < 0 ? idx : Math.min(best, idx)
  }, -1)
  if (startIdx < 0) return html
  const endIdx = html.indexOf(endMarker, startIdx)
  if (endIdx < 0) return html
  return html.slice(0, startIdx) + sectionHtml + '\n\n' + html.slice(endIdx)
}

const PARTNER_TECH_LINKS: Array<{ pattern: string; href: string }> = [
  { pattern: 'partner-logos/aws.png', href: '/technology/aws' },
  { pattern: 'partner-logos/azure.png', href: '/technology/azure' },
  { pattern: 'partner-logos/gcp.png', href: '/technology/gcp' },
  { pattern: 'partner-logos/databricks.png', href: '/technology/databricks' },
  { pattern: 'partner-logos/SAP.png', href: '/technology/sap' },
  { pattern: 'partner-logos/ServiceNow_logo.png', href: '/technology/servicenow' },
  { pattern: 'partner-logos/Salesforce.png', href: '/technology/salesforce' },
  { pattern: 'partner-logos/snowflake.svg', href: '/technology/snowflake' },
]

function wrapPartnerLogos(html: string): string {
  let next = html
  for (const { pattern, href } of PARTNER_TECH_LINKS) {
    const re = new RegExp(
      `(<div class="partner-box partner-logo-card"[^>]*>\\s*<img src="/figma-images/${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>)`,
      'gi',
    )
    next = next.replace(re, `<a href="${href}" class="partner-logo-link d-block text-decoration-none">$1</a>`)
  }
  return next
}

function patchUniqueIpSection(html: string, home: AnyDoc): string {
  if (!html.includes('id="unique-ip"')) return html

  const title = text(home.uniqueIpTitle) || 'Unique IP & Accelerators'
  const lead =
    text(home.uniqueIpLead) ||
    'Driving business transformation with deeper insights and faster time-to-market.'
  const accelerators = Array.isArray(home.uniqueIpAccelerators)
    ? (home.uniqueIpAccelerators as AnyDoc[])
    : []

  let next = html
  next = next.replace(
    /(<h2 class="home-section-title[^"]*"[^>]*>)([\s\S]*?)(<\/h2>)/,
    `$1${esc(title)}$3`,
  )
  next = next.replace(
    /(<p class="home-section-lead[^"]*"[^>]*>)([\s\S]*?)(<\/p>)/,
    `$1\n                    ${esc(lead)}\n                $3`,
  )

  for (const item of accelerators) {
    const key = text(item.key)
    const label = text(item.label)
    if (!key || !label) continue

    const btnRe = new RegExp(
      `(<button[^>]*data-ip-target="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>\\s*<span>)`,
      'i',
    )
    next = next.replace(btnRe, `$1${esc(label)}`)

    const mobileBtnRe = new RegExp(
      `(<button[^>]*class="ip-nav-btn[^"]*"[^>]*data-ip-target="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>)`,
      'gi',
    )
    next = next.replace(mobileBtnRe, (match) => {
      if (match.includes('<span>')) return match
      return match.replace(/>$/, `>${esc(label)}`)
    })

    const desc = text(item.description)
    if (desc) {
      const panelRe = new RegExp(
        `(<article[^>]*id="ip-panel-${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?<p class="card-text[^"]*ip-panel-lead"[^>]*>)([\\s\\S]*?)(<\\/p>)`,
        'i',
      )
      next = next.replace(panelRe, `$1${esc(desc)}$3`)
    }

    const imageUrl = item.image ? resolveMediaURL(item.image as never) : ''
    if (imageUrl) {
      const panelImgRe = new RegExp(
        `(<article[^>]*id="ip-panel-${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?<img[^>]*class="[^"]*ip-main-card[^"]*"[^>]*src=")([^"]*)`,
        'i',
      )
      next = next.replace(panelImgRe, `$1${esc(imageUrl)}`)
    }

    const href = text(item.externalHref)
    if (href) {
      const ctaRe = new RegExp(
        `(<article[^>]*id="ip-panel-${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?<a href=")([^"]*)(" class="v5-btn-outline)`,
        'i',
      )
      next = next.replace(ctaRe, `$1${esc(href)}$3`)
    }
  }

  return next
}

function patchHtmlBlock(html: string, posts: AnyDoc[], resources: HomeResources, home: AnyDoc): string {
  let next = html
  if (html.includes('partner_block')) {
    next = wrapPartnerLogos(next)
  }
  if (html.includes('impact-section') || html.includes('Impact That Matters')) {
    next = replaceImpactSection(next, homeImpactResourcesSectionHtml(resources))
  }
  if (posts.length && (next.includes('data-home-insights-section') || next.includes('Latest Insights'))) {
    next = replaceInsightsSection(next, homeInsightsSectionHtml(posts))
  }
  if (html.includes('id="unique-ip"')) {
    next = patchUniqueIpSection(next, home)
  }
  if (html.includes('partner_block')) {
    next = next.replace(
      /(<div class="py-5 position-relative partner_block">[\s\S]*?<a )href="#"/,
      '$1href="/technology"',
    )
  }
  return next
}

function isDynamicHomeHtml(html: string): boolean {
  return (
    html.includes('impact-section') ||
    html.includes('Impact That Matters') ||
    html.includes('data-home-insights-section') ||
    html.includes('Latest Insights') ||
    html.includes('partner_block') ||
    html.includes('id="unique-ip"')
  )
}

function enrichStructuredLayout(layout: AnyDoc[], home: AnyDoc, posts: AnyDoc[], resources: HomeResources): AnyDoc[] {
  return layout.map((block) => {
    const merged = mergeGlobalUniqueIpIntoBlock(block, home)
    return hydrateHomeStructuredBlock(merged, resources, posts)
  })
}

export async function withDynamicHomeSections(home: AnyDoc, payload: any): Promise<AnyDoc> {
  const layout = Array.isArray(home.layout) ? [...(home.layout as AnyDoc[])] : []
  if (!layout.length) return home

  const hasStructured = layoutHasHomeStructuredBlock(layout)

  const [postsRes, casesRes, papersRes] = await Promise.all([
    payload.find({
      collection: 'blogPosts',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 3,
      depth: 1,
    }),
    payload.find({
      collection: 'caseStudies',
      sort: ['-publishedAt', '-createdAt'],
      limit: 2,
      depth: 1,
    }),
    payload.find({
      collection: 'whitepapers',
      sort: '-publishedAt',
      limit: 1,
      depth: 1,
    }),
  ])

  const posts = (Array.isArray(postsRes.docs) ? postsRes.docs : []) as AnyDoc[]
  const cases = (Array.isArray(casesRes.docs) ? casesRes.docs : []) as AnyDoc[]
  const papers = (Array.isArray(papersRes.docs) ? papersRes.docs : []) as AnyDoc[]

  const resources: HomeResources = {
    caseStudy: cases[0],
    useCase: cases[1],
    blog: posts[0],
    whitepaper: papers[0],
  }

  if (hasStructured) {
    const nextLayout = enrichStructuredLayout(layout, home, posts, resources)
    return { ...home, layout: nextLayout }
  }

  if (!resources.caseStudy && !resources.blog && !resources.useCase && !resources.whitepaper && !posts.length) {
    return home
  }

  const nextLayout = layout.map((block) => {
    if (block?.blockType !== 'htmlEmbed' || typeof block.html !== 'string') return block
    const html = block.html as string
    if (!isDynamicHomeHtml(html)) return block
    return { ...block, html: patchHtmlBlock(html, posts, resources, home) }
  })

  return { ...home, layout: nextLayout }
}
