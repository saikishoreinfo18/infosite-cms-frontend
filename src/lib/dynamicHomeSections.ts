import { resolveBlogPostImageUrl } from '@/lib/mediaUrl'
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

function patchImpactBlogCard(html: string, post: AnyDoc | undefined): string {
  if (!post) return html
  const href = `/blogs/${text(post.slug)}`
  const title = esc(text(post.title) || 'Latest insight')
  const excerpt = esc(text(post.excerpt) || '')
  const image = postImage(post)
  const impactBlogImg = image
    ? `<img src="${esc(image)}" class="w-100 h-100 object-fit-cover" style="position: absolute; inset: 0; object-position: top center;" alt="" loading="lazy" decoding="async" />`
    : `<div class="w-100 h-100" style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(59,150,255,0.35), rgba(15,23,42,0.95));" aria-hidden="true"></div>`

  let next = html
  next = next.replace(/href="\/blogs\/data-platform-modernization-risks"/g, `href="${href}"`)
  next = next.replace(/\sdata-home-blog-featured/g, '')
  if (!next.includes('impact-inline-link')) return next

  next = next.replace(
    /<h4 class="fw-bolder text-white mb-2">[^<]*<\/h4>/,
    `<h4 class="fw-bolder text-white mb-2">${title}</h4>`,
  )
  next = next.replace(
    /<p class="text-white-50 small mb-3 lh-sm">[^<]*(?:&amp;[^;]*;)?[^<]*<\/p>\s*<a href="[^"]*" class="impact-inline-link"/,
    `<p class="text-white-50 small mb-3 lh-sm">${excerpt}</p>\n                                <a href="${href}" class="impact-inline-link"`,
  )
  // Replace the entire image column content — avoid duplicate/mangled src from partial replaces.
  next = next.replace(
    /(<div class="col-sm-5 position-relative"[^>]*>)[\s\S]*?(<\/div>\s*<div class="col-sm-7">)/,
    `$1\n                            ${impactBlogImg}\n                        $2`,
  )
  return next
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

function patchHtmlBlock(html: string, posts: AnyDoc[]): string {
  let next = html
  if (html.includes('partner_block')) {
    next = wrapPartnerLogos(next)
  }
  if (posts.length) {
    next = patchImpactBlogCard(next, posts[0])
    if (next.includes('data-home-insights-section') || next.includes('Latest Insights')) {
      next = replaceInsightsSection(next, homeInsightsSectionHtml(posts))
    }
  }
  next = next.replace(/href="\/blogs\/data-platform-modernization-risks"/g, posts[0] ? `/blogs/${text(posts[0].slug)}` : '/blogs')
  next = next.replace(/href="#" class="v5-btn-outline text-decoration-none motion-cta-button"[^>]*>Get Started<\/a>/g, (match) => {
    if (match.includes('partner_block') || html.includes('partner_block')) return match
    return match
  })
  if (html.includes('partner_block')) {
    next = next.replace(
      /(<div class="py-5 position-relative partner_block">[\s\S]*?<a )href="#"/,
      '$1href="/technology"',
    )
  }
  return next
}

export async function withDynamicHomeSections(home: AnyDoc, payload: { find: (args: Record<string, unknown>) => Promise<{ docs?: unknown[] }> }): Promise<AnyDoc> {
  const layout = Array.isArray(home.layout) ? [...(home.layout as AnyDoc[])] : []
  if (!layout.length) return home

  const postsRes = await payload.find({
    collection: 'blogPosts',
    where: { status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: 3,
    depth: 1,
  })
  const posts = (Array.isArray(postsRes.docs) ? postsRes.docs : []) as AnyDoc[]
  if (!posts.length) return home

  const nextLayout = layout.map((block) => {
    if (block?.blockType !== 'htmlEmbed' || typeof block.html !== 'string') return block
    const html = block.html as string
    if (
      !html.includes('data-platform-modernization-risks') &&
      !html.includes('data-home-insights-section') &&
      !html.includes('data-home-blog-featured') &&
      !html.includes('Latest Insights') &&
      !html.includes('partner_block')
    ) {
      return block
    }
    return { ...block, html: patchHtmlBlock(html, posts) }
  })

  return { ...home, layout: nextLayout }
}
