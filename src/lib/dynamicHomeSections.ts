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

  const featTitle = esc(text(featured?.title) || 'AI Agent for Interviews that Delivers 40% less workload & Faster Scheduling')
  const featExcerpt = esc(
    'Alex is an AI-driven Level 1 Interview Agent designed to automate the initial stages of the hiring process. It conducts standardized candidate screenings and coordinates interviews, easing the burden on HR teams.',
  )
  const featImg = esc((featured ? postImage(featured) : '') || '/legacy/images/figma-home/impact-card-main.jpg')
  const featTag = esc(text(featured?.category) || 'HI Tech')
  const featHref = 'https://www.infoservices.com/case-studies/ai-interview-agent-for-smarter-hiring'

  const blogTitle = esc(text(blog?.title) || 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer')
  const blogExcerpt = esc(
    'In a transformative collaboration, Info Services partnered with the American multinational automobile manufacturer to orchestrate a seamless migration from on-premises and PCF-based applications to the Google Cloud Platform (GCP).',
  )
  const blogImg = esc((blog ? postImage(blog) : '') || '/legacy/images/figma-home/impact-card-top.jpg')
  const blogHref = 'https://www.infoservices.com/case-studies/gcp'

  const ucTitle = esc(text(useCase?.title) || 'Scalable & Secure Software-defined Vehicle Infrastructure for an Auto Manufacturer by Info Services')
  const ucExcerpt = esc('Info Services collaborated with a multinational automobile company to establish a robust and scalable cloud infrastructure on the Microsoft Azure platform for processing and overseeing data from software-defined vehicles.')
  const ucImg = esc((useCase ? postImage(useCase) : '') || '/legacy/images/figma-home/impact-card-small-1.jpg')
  const ucHref = 'https://www.infoservices.com/case-studies/Software-defined-Vehicle-Infrastructure-for-an-Auto-Manufacturer'

  const wpTitle = esc(text(whitepaper?.title) || 'Transforming Decision-Making and Workflow Automation Using Intelligent, Reasoning-Based Agents')
  const wpExcerpt = esc('This case study highlights the migration of data engineering pipelines from a combination of AWS EMR and Snowflake architecture to a unified Databricks platform.')
  const wpImg = esc((whitepaper ? postImage(whitepaper) : '') || '/legacy/images/figma-home/impact-card-small-2.jpg')
  const wpHref = 'https://www.infoservices.com/case-studies/Transforming-Data-Engineering-with-Databricks-for-a-Leading-Media-and-Entertainment'

  return `<!-- IMPACT THAT MATTERS SECTION -->
<div class="py-5 position-relative impact-section" data-home-impact-section>
    <style>
        .impact-section .impact-card {
            background: #121624 !important;
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 24px !important;
            transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.4s ease, border-color 0.4s ease;
        }
        .impact-section .impact-card:hover {
            transform: translateY(-8px);
            border-color: rgba(59, 150, 255, 0.4);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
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
            color: rgba(255, 255, 255, 0.7) !important;
        }
        .impact-section .impact-inline-link {
            color: #3B96FF;
            font-weight: 700;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            transition: gap 0.25s ease;
        }
        .impact-section .impact-inline-link:hover { gap: 10px; color: #60a5fa; }
    </style>
    <div class="container position-relative z-2">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div class="mb-3 mb-md-0">
                <span className="home-badge mb-3">RESOURCES</span>
                <h2 class="home-section-title display-3 mb-0" data-gsap="textReveal" data-gsap-delay="0.08">Impact That Matters</h2>
            </div>
        </div>

        <div class="row g-4 align-items-stretch mt-2 impact-grid">
            <!-- Left Featured Card -->
            <div class="col-lg-5 col-md-12 mb-4 mb-lg-0 impact-col-left">
                <div class="card impact-card h-100 overflow-hidden border-0 shadow-lg p-3 p-lg-4 d-flex flex-column justify-content-between" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div>
                        <div class="rounded-4 overflow-hidden mb-3" style="height: 260px; width: 100%;">
                            <img src="${featImg}" alt="${featTitle}" class="w-100 h-100 object-fit-cover" loading="lazy" decoding="async" />
                        </div>
                        <div class="d-flex align-items-center justify-content-between gap-2 mb-3 px-1">
                            <span class="impact-pill-outline">${featTag}</span>
                            <span class="impact-metric"><i class="bi bi-graph-down-arrow" aria-hidden="true"></i> Cost -40%</span>
                        </div>
                        <div class="px-1">
                            <h3 class="fw-bold text-white mb-2 fs-4">${featTitle}</h3>
                            <p class="text-white-50 mb-3 small lh-sm">${featExcerpt}</p>
                        </div>
                    </div>
                    <div class="px-1 mt-auto">
                        <a href="${featHref}" class="discovery-btn w-100">
                          <span class="cta-spacer" aria-hidden="true">Read Case Study</span>
                          <span class="cta-text-old">Read Case Study</span>
                          <span class="cta-text-new" aria-hidden="true">Read Case Study</span>
                        </a>
                    </div>
                </div>
            </div>

            <!-- Right Column Grid -->
            <div class="col-lg-7 d-flex flex-column gap-4 impact-col-right">
                <!-- Top Wide Card -->
                <div class="card impact-card overflow-hidden border-0 shadow-lg p-3 p-lg-4" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="row g-3 align-items-center h-100">
                        <div class="col-sm-5 h-100">
                            <div class="rounded-4 overflow-hidden h-100" style="min-height: 140px; max-height: 180px;">
                                <img src="${blogImg}" class="w-100 h-100 object-fit-cover" alt="${blogTitle}" loading="lazy" decoding="async" />
                            </div>
                        </div>
                        <div class="col-sm-7 d-flex flex-column justify-content-center h-100 py-1">
                            <div class="px-1">
                                <h3 class="fw-bold text-white mb-2 fs-5 lh-sm">${blogTitle}</h3>
                                <p class="text-white-50 small mb-3 lh-sm">${blogExcerpt}</p>
                            </div>
                            <div class="px-1 mt-auto">
                                <a href="${blogHref}" class="impact-inline-link small fw-bold text-decoration-none" style="color: #3B96FF;">Explore Story <i class="bi bi-arrow-right ms-1"></i></a>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom 2 Small Cards -->
                <div class="row g-4 align-items-stretch">
                    <div class="col-md-6 mb-3 mb-md-0">
                        <div class="card impact-card h-100 overflow-hidden border-0 shadow-lg p-3 d-flex flex-column justify-content-between" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                            <div>
                                <div class="rounded-4 overflow-hidden mb-3" style="height: 140px; width: 100%;">
                                    <img src="${ucImg}" alt="${ucTitle}" class="w-100 h-100 object-fit-cover" loading="lazy" decoding="async" />
                                </div>
                                <div class="px-1">
                                    <h3 class="fw-bold text-white mb-2 fs-6">${ucTitle}</h3>
                                    <p class="text-white-50 small mb-3 lh-sm" style="font-size: 0.82rem;">${ucExcerpt}</p>
                                </div>
                            </div>
                            <div class="px-1 mt-auto">
                                <a href="${ucHref}" class="impact-inline-link small fw-bold text-decoration-none" style="color: #3B96FF;">View IoT Solution <i class="bi bi-arrow-right ms-1"></i></a>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 mb-3 mb-md-0">
                        <div class="card impact-card h-100 overflow-hidden border-0 shadow-lg p-3 d-flex flex-column justify-content-between" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                            <div>
                                <div class="rounded-4 overflow-hidden mb-3" style="height: 140px; width: 100%;">
                                    <img src="${wpImg}" alt="${wpTitle}" class="w-100 h-100 object-fit-cover" loading="lazy" decoding="async" />
                                </div>
                                <div class="px-1">
                                    <h3 class="fw-bold text-white mb-2 fs-6">${wpTitle}</h3>
                                    <p class="text-white-50 small mb-3 lh-sm" style="font-size: 0.82rem;">${wpExcerpt}</p>
                                </div>
                            </div>
                            <div class="px-1 mt-auto">
                                <a href="${wpHref}" class="impact-inline-link small fw-bold text-decoration-none" style="color: #3B96FF;">View IoT Solution <i class="bi bi-arrow-right ms-1"></i></a>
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

  const paperTitle = featured
    ? esc(text(featured.title) || 'Scalable Cloud Data Lake')
    : 'Scalable Cloud Data Lake'
  const paperExcerpt = featured
    ? esc(text(featured.excerpt) || 'How we helped Ford migrate to multi-cloud infrastructure, reducing costs by 35% while improving agility and innovation speed.')
    : 'How we helped Ford migrate to multi-cloud infrastructure, reducing costs by 35% while improving agility and innovation speed.'
  const paperHref = 'https://infoservices-website-assets.s3.us-east-1.amazonaws.com/whitepapers/scalable-cloud-data-lake.pdf'
  const paperImageSrc = featured
    ? esc(postImage(featured) || '/legacy/images/figma-home/whitepaper-cover.png')
    : '/legacy/images/figma-home/whitepaper-cover.png'
  const paperBadge = featured ? esc(text(featured.category) || 'Whitepaper') : 'Whitepaper'

  // Side cards fallbacks
  const firstBlog = side[0]
  const secondBlog = side[1]

  const blog1Title = esc('How to Cut AWS AI Costs After Implementation')
  const blog1Excerpt = esc('AWS AI Cost Leaks Draining Your Budget After Implementation and the Structured Fixes for Each One')
  const blog1Href = 'https://www.infoservices.com/blogs/how-to-stop-wasting-money-on-aws-ai-cost-optimisation'
  const blog1Badge = firstBlog ? esc(text(firstBlog.category) || 'Blog') : 'Blog'

  const blog2Title = esc('AWS Generative AI Implementation: What It Builds, What It Costs, and How Long It Takes')
  const blog2Excerpt = esc('Seven Use Cases, Three Cost Tiers, Three Deployment Phases')
  const blog2Href = 'https://www.infoservices.com/blogs/aws-generative-ai-implementation-cost'
  const blog2Badge = secondBlog ? esc(text(secondBlog.category) || 'Blog') : 'Blog'

  return `<!-- INSIGHTS & RESOURCES / WHITEPAPERS — Figma (blog cards hydrated at runtime via data-home-insights-section) -->
<div class="py-5 insights-section" data-home-insights-section style="background: transparent !important;">
    <style>
        .insights-section {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
            position: relative;
        }
        .insights-section .insights-card {
            background: rgba(14, 17, 30, 0.85) !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            border-radius: 24px !important;
            padding: 28px 24px !important;
            min-height: 290px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.4s ease, border-color 0.4s ease;
        }
        .insights-section .insights-card:hover {
            transform: translateY(-6px);
            border-color: rgba(56, 189, 248, 0.45) !important;
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
        }
        .insights-section .insights-pill-tag-header {
            display: inline-flex;
            align-items: center;
            padding: 7px 18px;
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 0.72rem;
            font-weight: 600;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: #38bdf8;
            background: rgba(15, 23, 42, 0.6);
            border: 1px solid rgba(56, 189, 248, 0.4);
            border-radius: 9999px;
            margin-bottom: 24px;
        }
        .insights-section .insights-pill-purple,
        .insights-section .insights-pill-blue {
            display: inline-flex;
            align-items: center;
            padding: 4px 14px;
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.04em;
            color: #38bdf8;
            border: 1px solid rgba(56, 189, 248, 0.45);
            border-radius: 9999px;
            background: rgba(15, 23, 42, 0.5);
            margin-bottom: 12px;
            width: fit-content;
        }
        .insights-section .insights-heading-main {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: clamp(2.5rem, 5vw, 3.5rem);
            font-weight: 600 !important;
            line-height: 1.12;
            letter-spacing: -0.035em;
            color: #ffffff !important;
            margin-bottom: 12px;
        }
        .insights-section .insights-subheading-lead {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 1.05rem;
            font-weight: 400;
            line-height: 1.5;
            letter-spacing: -0.005em;
            color: rgba(255, 255, 255, 0.72) !important;
            max-width: 650px;
            margin-bottom: 48px;
        }
        .insights-section .blog-card-title-styled {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 1.625rem !important; /* 26px bold title matching screenshot */
            font-weight: 700 !important;
            line-height: 1.25;
            letter-spacing: -0.02em;
            color: #ffffff !important;
            margin-bottom: 18px;
        }
        .insights-section .blog-card-excerpt-styled {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 0.84rem !important; /* 13.5px description matching screenshot */
            font-weight: 400;
            line-height: 1.55;
            color: rgba(255, 255, 255, 0.62) !important;
            margin-bottom: 48px;
        }
        .discovery-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 0.6rem 1.4rem;
          border-radius: 999px;
          border: 1.5px solid transparent;
          background-image: linear-gradient(#05070d, #05070d), linear-gradient(90deg, #e040fb, #00e5ff);
          background-origin: border-box;
          background-clip: padding-box, border-box;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          margin-top: auto;
        }
        .discovery-btn .cta-spacer {
          visibility: hidden;
          display: block;
        }
        .discovery-btn .cta-text-old {
          position: absolute;
          inset: -2px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          will-change: transform;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .discovery-btn .cta-text-new {
          position: absolute;
          inset: -2px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          background: linear-gradient(90deg, #e040fb, #00e5ff);
          transform: translateY(100%);
          will-change: transform;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          border-radius: 999px;
        }
        .discovery-btn:hover .cta-text-old {
          transform: translateY(-100%);
        }
        .discovery-btn:hover .cta-text-new {
          transform: translateY(0%);
        }
        .insights-section .insights-inline-link {
            color: #38bdf8 !important;
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-weight: 600;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.95rem;
            transition: gap 0.25s ease;
        }
        .insights-section .insights-inline-link:hover { gap: 10px; color: #60a5fa !important; }
    </style>
    <div class="container py-4">
        <div class="mb-4 text-start">
            <span class="insights-pill-tag-header">INSIGHTS &amp; RESOURCES</span>
            <h2 class="insights-heading-main mt-2" data-gsap="textReveal" data-gsap-delay="0.08">Latest Insights &amp; Resources</h2>
            <p class="insights-subheading-lead">Explore our expert insights on AI, Cloud, and Digital Transformation</p>
        </div>
        
        <div class="row g-4 align-items-stretch">
            <!-- Card 1: Whitepaper Featured (Left - Wide Horizontal Layout) -->
            <div class="col-lg-5 col-md-12 mb-3 mb-lg-0" style="flex: 0 0 45%; max-width: 45%;">
                <div class="card insights-card h-100 border-0 overflow-hidden shadow-lg p-3.5 p-lg-4 d-flex flex-column justify-content-between" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="row g-3 align-items-center h-100">
                        <div class="col-5 text-center d-flex align-items-center justify-content-center h-100 p-0 ps-1">
                            <img src="/legacy/images/figma-home/whitepaper-cover.png" style="object-fit: contain; height: 100%; max-height: 230px; width: auto; max-width: 100%; border-radius: 6px; filter: drop-shadow(-8px 10px 22px rgba(0,0,0,0.65));" alt="${paperTitle}" loading="lazy" decoding="async" />
                        </div>
                        <div class="col-7 d-flex flex-column justify-content-between h-100 py-1 ps-2">
                            <div>
                                <span class="insights-pill-purple">${paperBadge}</span>
                                <h3 class="fw-bold text-white mb-2" style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.45rem; line-height: 1.25; letter-spacing: -0.02em;">${paperTitle}</h3>
                                <p class="blog-card-excerpt-styled" style="margin-bottom: 24px;">${paperExcerpt}</p>
                            </div>
                            <a href="${paperHref}" class="discovery-btn w-100">
                              <span class="cta-spacer" aria-hidden="true">Download Now</span>
                              <span class="cta-text-old">Download Now</span>
                              <span class="cta-text-new" aria-hidden="true">Download Now</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Card 2: Blog (Middle) -->
            <div class="col-lg-3.5 col-md-6 mb-3 mb-md-0" style="flex: 0 0 27.5%; max-width: 27.5%;">
                <div class="card insights-card h-100 border-0 overflow-hidden shadow-lg p-4 d-flex flex-column justify-content-between" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="d-flex flex-column">
                        <span class="insights-pill-blue">${blog1Badge}</span>
                        <h3 class="blog-card-title-styled">${blog1Title}</h3>
                        <p class="blog-card-excerpt-styled">${blog1Excerpt}</p>
                    </div>
                    <a href="${blog1Href}" class="insights-inline-link">Keep Reading &rarr;</a>
                </div>
            </div>

            <!-- Card 3: Blog (Right) -->
            <div class="col-lg-3.5 col-md-6 mb-3 mb-md-0" style="flex: 0 0 27.5%; max-width: 27.5%;">
                <div class="card insights-card h-100 border-0 overflow-hidden shadow-lg p-4 d-flex flex-column justify-content-between" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                    <div class="d-flex flex-column">
                        <span class="insights-pill-blue">${blog2Badge}</span>
                        <h3 class="blog-card-title-styled">${blog2Title}</h3>
                        <p class="blog-card-excerpt-styled">${blog2Excerpt}</p>
                    </div>
                    <a href="${blog2Href}" class="insights-inline-link">Keep Reading &rarr;</a>
                </div>
            </div>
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
