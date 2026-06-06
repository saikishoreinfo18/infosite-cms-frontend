import Script from 'next/script'

import { InnerPageHero } from '@/components/site/InnerPageHero'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import {
  CAPABILITY_LIST_ORDER,
  capabilityCardExcerpt,
  isCapabilityPageSlug,
  isBackupCapabilitySlug,
} from '@/lib/capabilityCatalog'
import { getPayloadClient } from '@/lib/payload'
import { publicMediaUrl } from '@/lib/publicAssetPath'

type AnyDoc = Record<string, unknown>
type CapabilityItem = {
  slug: `capability/${(typeof CAPABILITY_LIST_ORDER)[number]}`
  title: string
  excerpt: string
  href: string
  image: string
}
const BASE_PATH = (process.env.NEXT_BASE_PATH || '').trim()

function siteAsset(path: string): string {
  if (!path.startsWith('/')) return path
  if (!BASE_PATH || BASE_PATH === '/') return path
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path
  return `${BASE_PATH}${path}`
}

function text(value: unknown): string {
  return String(value || '').trim()
}

function capabilityVisualBySlug(slug: string): string {
  const s = slug.toLowerCase()
  if (s.includes('ai') || s.includes('machine') || s.includes('gen')) {
    return publicMediaUrl('/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg')
  }
  if (s.includes('cloud') || s.includes('xops')) {
    return publicMediaUrl('/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg')
  }
  if (s.includes('business-intelligence') || s.includes('salesforce') || s.includes('quality')) {
    return publicMediaUrl('/legacy/images/services-industries/services/Business-Intelligence.jpg')
  }
  if (s.includes('data')) {
    return publicMediaUrl('/legacy/images/services-industries/services/Data-Engineering.jpg')
  }
  if (s.includes('cyber') || s.includes('security')) {
    return publicMediaUrl('/legacy/images/services-industries/services/Cyber-Security.jpg')
  }
  if (s.includes('mobility') || s.includes('embedded')) {
    return publicMediaUrl('/legacy/images/services-industries/services/Mobility-Services.jpg')
  }
  return publicMediaUrl('/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg')
}

export default async function CapabilitiesArchivePage() {
  const payload = await getPayloadClient()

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

  const items = (pagesRes.docs as AnyDoc[])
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
      (doc): doc is CapabilityItem =>
        isCapabilityPageSlug(doc.slug) && Boolean(doc.title) && !isBackupCapabilitySlug(doc.slug),
    )

  const rankByRouteSlug = new Map<CapabilityItem['slug'], number>(
    CAPABILITY_LIST_ORDER.map((routeSlug, idx) => [`capability/${routeSlug}`, idx] as const),
  )
  const sorted = [...items].sort((a, b) => {
    const ra = rankByRouteSlug.get(a.slug)
    const rb = rankByRouteSlug.get(b.slug)
    if (ra != null && rb != null) return ra - rb
    if (ra != null) return -1
    if (rb != null) return 1
    return a.title.localeCompare(b.title)
  })

  return (
    <>
      <BodyPageClass className="page-services-v5 theme-v2-page" />
      <div className="cms-page-content">
        <InnerPageHero
          overlay="v5"
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Capabilities' }]}
          tag="CAPABILITIES"
          title="Enterprise-Grade"
          highlight="Capabilities"
          subtitle="Explore our engineering capabilities across AI, cloud, data, platform modernization, and managed delivery."
          ctas={[
            { label: 'Start a Conversation', href: '#contact', variant: 'v5-primary' },
            { label: 'Explore Case Studies', href: '/case-studies', variant: 'v5-outline' },
          ]}
        />

        {sorted.length ? (
          <section className="services-parallax-section theme-v2-section home-v2-purple-band home-v2-section--grid py-5">
            <div className="container">
              <div className="row justify-content-center text-center mb-4">
                <div className="col-xl-9">
                  <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                    What we do
                  </span>
                  <h2 className="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.12">
                    Capability portfolio
                  </h2>
                </div>
              </div>

              <div className="parallax-stack">
                {sorted.map((item, idx) => (
                  <article
                    className="parallax-card parallax-card-upgraded"
                    key={item.slug}
                    data-gsap="cardReveal"
                    data-gsap-delay={String(Math.min(idx * 0.08, 0.32))}
                    data-gsap-hover="lift"
                  >
                    <div className="row g-4 align-items-center">
                      <div className={`col-lg-7 ${idx % 2 === 1 ? 'order-lg-2' : ''}`}>
                        <span className="home-v2-kicker theme-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.12">
                          Capability
                        </span>
                        <h3 className="parallax-title" data-gsap="textReveal" data-gsap-delay="0.18">
                          {item.title}
                        </h3>
                        {item.excerpt ? (
                          <p className="parallax-desc" data-gsap="fadeIn" data-gsap-delay="0.24">
                            {item.excerpt}
                          </p>
                        ) : null}
                        <a href={item.href} className="sd-pane-cta">
                          Explore capability <i className="bi bi-arrow-right" aria-hidden="true"></i>
                        </a>
                      </div>
                      <div className={`col-lg-5 ${idx % 2 === 1 ? 'order-lg-1' : ''}`}>
                        <div className="parallax-visual-container">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.image} className="parallax-img" alt={item.title} loading="lazy" />
                          <div className="parallax-visual-glow"></div>
                          <div className="parallax-visual-badge">
                            <span data-gsap="countUp" data-gsap-delay="0.18">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>
      <Script src={siteAsset('/legacy/js/service-tabs.js')} strategy="afterInteractive" />
    </>
  )
}
