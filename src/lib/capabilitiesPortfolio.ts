import {
  CAPABILITY_LIST_ORDER,
  capabilityCardExcerpt,
  isCapabilityPageSlug,
} from '@/lib/capabilityCatalog'
import { publicMediaUrl } from '@/lib/publicAssetPath'

export const CAPABILITIES_PORTFOLIO_MARKER = 'data-capabilities-portfolio'

type AnyDoc = Record<string, unknown>

export type CapabilityPortfolioItem = {
  slug: string
  title: string
  excerpt: string
  href: string
  image: string
}

function text(value: unknown): string {
  return String(value || '').trim()
}

export function capabilityLegacyImagePath(slug: string): string {
  const s = slug.toLowerCase()
  if (s.includes('ai') || s.includes('machine') || s.includes('gen')) {
    return '/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg'
  }
  if (s.includes('cloud') || s.includes('xops')) {
    return '/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg'
  }
  if (s.includes('business-intelligence') || s.includes('salesforce') || s.includes('quality')) {
    return '/legacy/images/services-industries/services/Business-Intelligence.jpg'
  }
  if (s.includes('data')) {
    return '/legacy/images/services-industries/services/Data-Engineering.jpg'
  }
  if (s.includes('cyber') || s.includes('security')) {
    return '/legacy/images/services-industries/services/Cyber-Security.jpg'
  }
  if (s.includes('mobility') || s.includes('embedded')) {
    return '/legacy/images/services-industries/services/Mobility-Services.jpg'
  }
  return '/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg'
}

export function capabilityVisualBySlug(slug: string): string {
  return publicMediaUrl(capabilityLegacyImagePath(slug))
}

export function capabilitiesPortfolioPlaceholderHtml(): string {
  return `<div ${CAPABILITIES_PORTFOLIO_MARKER}>
  <p style="margin:0;padding:1rem;border:1px dashed rgba(59,150,255,0.45);border-radius:8px;color:#94a3b8;font-size:0.9rem;">
    <strong>Capability portfolio (auto-generated)</strong> — this block is replaced on the live site with cards from all <code>capability/*</code> pages.
    To edit manually: open this page → Dynamic Feeds → set <em>Capabilities portfolio mode</em> to <strong>Manual</strong>, then replace this HTML with your custom portfolio markup.
  </p>
</div>`
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildCapabilitiesPortfolioHtml(items: CapabilityPortfolioItem[]): string {
  if (!items.length) {
    return `<div ${CAPABILITIES_PORTFOLIO_MARKER}></div>`
  }

  const cards = items
    .map((item, idx) => {
      const flip = idx % 2 === 1
      return `                  <article
                    class="parallax-card parallax-card-upgraded"
                    data-gsap="cardReveal"
                    data-gsap-delay="${String(Math.min(idx * 0.08, 0.32))}"
                    data-gsap-hover="lift"
                  >
                    <div class="row g-4 align-items-center">
                      <div class="col-lg-7${flip ? ' order-lg-2' : ''}">
                        <span class="home-v2-kicker theme-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.12">
                          Capability
                        </span>
                        <h3 class="parallax-title" data-gsap="textReveal" data-gsap-delay="0.18">
                          ${esc(item.title)}
                        </h3>
                        ${
                          item.excerpt
                            ? `<p class="parallax-desc" data-gsap="fadeIn" data-gsap-delay="0.24">${esc(item.excerpt)}</p>`
                            : ''
                        }
                        <a href="${item.href}" class="sd-pane-cta">
                          Explore capability <i class="bi bi-arrow-right" aria-hidden="true"></i>
                        </a>
                      </div>
                      <div class="col-lg-5${flip ? ' order-lg-1' : ''}">
                        <div class="parallax-visual-container">
                          <img src="${esc(item.image)}" class="parallax-img" alt="${esc(item.title)}" loading="lazy" />
                          <div class="parallax-visual-glow"></div>
                          <div class="parallax-visual-badge">
                            <span data-gsap="countUp" data-gsap-delay="0.18">${String(idx + 1).padStart(2, '0')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>`
    })
    .join('\n')

  return `<section class="services-parallax-section theme-v2-section home-v2-purple-band home-v2-section--grid py-5" ${CAPABILITIES_PORTFOLIO_MARKER}>
    <div class="container">
      <div class="row justify-content-center text-center mb-4">
        <div class="col-xl-9">
          <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">What we do</span>
          <h2 class="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.12">Capability portfolio</h2>
        </div>
      </div>
      <div class="parallax-stack">
${cards}
      </div>
    </div>
  </section>`
}

export async function fetchCapabilityPortfolioItems(payload: any): Promise<CapabilityPortfolioItem[]> {
  const pagesRes = await payload
    .find({
      collection: 'pages',
      limit: 1000,
      depth: 1,
      overrideAccess: true,
      includeLockStatus: false,
      sort: 'title',
    })
    .catch(() => ({ docs: [] as AnyDoc[] }))

  const items: CapabilityPortfolioItem[] = (pagesRes.docs as AnyDoc[])
    .map((doc) => {
      const slug = text(doc.slug)
      return {
        slug,
        title: text(doc.title),
        excerpt: capabilityCardExcerpt(slug, doc as Parameters<typeof capabilityCardExcerpt>[1]),
        href: `/${slug}`,
        image: capabilityVisualBySlug(slug),
      }
    })
    .filter(
      (doc): doc is CapabilityPortfolioItem =>
        isCapabilityPageSlug(doc.slug) && Boolean(doc.title),
    )

  const rankByRouteSlug = new Map<CapabilityPortfolioItem['slug'], number>(
    CAPABILITY_LIST_ORDER.map((routeSlug, idx) => [`capability/${routeSlug}`, idx] as const),
  )

  return [...items].sort((a, b) => {
    const ra = rankByRouteSlug.get(a.slug)
    const rb = rankByRouteSlug.get(b.slug)
    if (ra != null && rb != null) return ra - rb
    if (ra != null) return -1
    if (rb != null) return 1
    return a.title.localeCompare(b.title)
  })
}

export function layoutHasPortfolioMarker(layout: unknown[]): boolean {
  return layout.some((block) => {
    if (!block || typeof block !== 'object') return false
    const row = block as Record<string, unknown>
    if (row.blockType !== 'htmlEmbed') return false
    const html = String(row.html || '')
    return html.includes(CAPABILITIES_PORTFOLIO_MARKER) || html.includes('CAPABILITIES_PORTFOLIO')
  })
}
