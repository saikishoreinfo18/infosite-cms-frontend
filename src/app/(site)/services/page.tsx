import Script from 'next/script'

import { InnerPageHero } from '@/components/site/InnerPageHero'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { getPayloadClient } from '@/lib/payload'

type AnyDoc = Record<string, unknown>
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

function serviceVisualBySlug(slug: string): string {
  const s = slug.toLowerCase()
  if (s.includes('ai') || s.includes('machine-learning') || s.includes('genai')) {
    return siteAsset('/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg')
  }
  if (s.includes('cloud')) {
    return siteAsset('/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg')
  }
  if (s.includes('business-intelligence') || s.includes('bi') || s.includes('salesforce') || s.includes('quality')) {
    return siteAsset('/legacy/images/services-industries/services/Business-Intelligence.jpg')
  }
  if (s.includes('data')) {
    return siteAsset('/legacy/images/services-industries/services/Data-Engineering.jpg')
  }
  if (s.includes('cyber') || s.includes('security')) {
    return siteAsset('/legacy/images/services-industries/services/Cyber-Security.jpg')
  }
  if (s.includes('mobility') || s.includes('mobile')) {
    return siteAsset('/legacy/images/services-industries/services/Mobility-Services.jpg')
  }
  return siteAsset('/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg')
}

function industryVisualByLabel(label: string): string {
  const s = label.toLowerCase()
  if (s.includes('media') || s.includes('entertain')) return siteAsset('/legacy/images/services-industries/industries/Media-and-Ent.jpg')
  if (s.includes('manuf')) return siteAsset('/legacy/images/services-industries/industries/Manufacturing.jpg')
  if (s.includes('health')) return siteAsset('/legacy/images/services-industries/industries/Healthcare.jpg')
  if (s.includes('auto')) return siteAsset('/legacy/images/services-industries/industries/Automotive.jpg')
  if (s.includes('retail') || s.includes('supply')) return siteAsset('/legacy/images/services-industries/industries/Supply-Chain.jpg')
  if (s.includes('fin')) return siteAsset('/legacy/images/services-industries/industries/Fintech.jpg')
  return siteAsset('/legacy/images/services-industries/industries/Media-and-Ent.jpg')
}

function looksUsableImageUrl(url: string): boolean {
  const v = url.trim()
  if (!v) return false
  if (v.includes('undefined') || v.includes('null')) return false
  if (v.startsWith('data:')) return true
  if (v.startsWith('/')) return true
  if (v.startsWith('http://') || v.startsWith('https://')) return true
  return false
}

function normalizeImageUrl(url: string): string {
  const v = url.trim()
  if (!v) return ''
  if (v.startsWith('images/')) return siteAsset(`/legacy/${v}`)
  if (v.startsWith('legacy/')) return siteAsset(`/${v}`)
  if (v.startsWith('/legacy/')) return siteAsset(v)
  return v
}

export default async function ServicesArchivePage() {
  const payload = await getPayloadClient()
  const [servicesRes, caseStudiesRes, blogPostsRes] = await Promise.all([
    payload
      .find({
        collection: 'services',
        limit: 100,
        depth: 0,
        overrideAccess: true,
        includeLockStatus: false,
        sort: 'title',
      })
      .catch(() => ({ docs: [] })),
    payload
      .find({
        collection: 'caseStudies',
        limit: 12,
        depth: 1,
        overrideAccess: true,
        includeLockStatus: false,
        sort: '-publishedAt',
      })
      .catch(() => ({ docs: [] })),
    payload
      .find({
        collection: 'blogPosts',
        where: { status: { equals: 'published' } },
        limit: 6,
        depth: 1,
        overrideAccess: true,
        includeLockStatus: false,
        sort: '-publishedAt',
      })
      .catch(() => ({ docs: [] })),
  ])

  const serviceItems = (servicesRes.docs as AnyDoc[])
    .map((doc) => ({
      slug: text(doc.slug),
      title: text(doc.title),
      excerpt: text(doc.excerpt),
      tag: text(doc.tag),
      heroImage: doc.heroImage,
      legacyImageUrl: text(doc.legacyImageUrl),
    }))
    .filter((doc) => doc.slug && doc.title)
    .map((doc) => {
      const heroImage = doc.heroImage && typeof doc.heroImage === 'object' ? resolveMediaURL(doc.heroImage as AnyDoc) : ''
      const mapped = serviceVisualBySlug(doc.slug)
      return {
        slug: doc.slug,
        title: doc.title,
        excerpt: doc.excerpt,
        tag: doc.tag,
        image: mapped || heroImage || doc.legacyImageUrl || siteAsset('/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg'),
      }
    })
    .slice(0, 8)

  const caseItems = (caseStudiesRes.docs as AnyDoc[])
    .map((doc) => {
      const heroImage = doc.heroImage && typeof doc.heroImage === 'object' ? resolveMediaURL(doc.heroImage as AnyDoc) : ''
      const industry = text(doc.industry) || 'Case Study'
      const fallbackImage = industryVisualByLabel(industry)
      const preferredImage = normalizeImageUrl(heroImage || text(doc.legacyImageUrl))
      return {
        slug: text(doc.slug),
        title: text(doc.title) || 'Case Study',
        industry,
        excerpt: text(doc.excerpt),
        outcome: text(doc.outcome),
        image: looksUsableImageUrl(preferredImage) ? preferredImage : fallbackImage,
      }
    })
    .filter((doc) => doc.slug)

  const topCaseStudies = caseItems.slice(0, 3)

  const insightItems = (blogPostsRes.docs as AnyDoc[])
    .map((doc) => {
      const image = doc.featureImage && typeof doc.featureImage === 'object' ? resolveMediaURL(doc.featureImage as AnyDoc) : ''
      return {
        slug: text(doc.slug),
        title: text(doc.title) || 'Insight',
        category: text(doc.category) || 'Insights',
        image,
      }
    })
    .filter((doc) => doc.slug)
    .slice(0, 3)

  const industryCatalog = [
    { id: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
    { id: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
    { id: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
    { id: 'automotive', label: 'Automotive', icon: 'bi-car-front-fill' },
    { id: 'retail', label: 'Supply Chain', icon: 'bi-truck' },
    { id: 'fintech', label: 'Fintech', icon: 'bi-bank' },
  ] as const

  const industryVisualById: Record<(typeof industryCatalog)[number]['id'], string> = {
    media: siteAsset('/legacy/images/services-industries/industries/Media-and-Ent.jpg'),
    manufacturing: siteAsset('/legacy/images/services-industries/industries/Manufacturing.jpg'),
    healthcare: siteAsset('/legacy/images/services-industries/industries/Healthcare.jpg'),
    automotive: siteAsset('/legacy/images/services-industries/industries/Automotive.jpg'),
    retail: siteAsset('/legacy/images/services-industries/industries/Supply-Chain.jpg'),
    fintech: siteAsset('/legacy/images/services-industries/industries/Fintech.jpg'),
  }

  const mapIndustryId = (raw: string): (typeof industryCatalog)[number]['id'] | null => {
    const s = raw.toLowerCase()
    if (s.includes('health')) return 'healthcare'
    if (s.includes('auto')) return 'automotive'
    if (s.includes('fin')) return 'fintech'
    if (s.includes('retail') || s.includes('supply')) return 'retail'
    if (s.includes('manuf')) return 'manufacturing'
    if (s.includes('media') || s.includes('entertain')) return 'media'
    return null
  }

  const selectedIndustryIds = new Set(
    caseItems
      .map((item) => mapIndustryId(item.industry))
      .filter((id): id is NonNullable<typeof id> => Boolean(id)),
  )
  for (const entry of industryCatalog) {
    if (selectedIndustryIds.size >= 6) break
    selectedIndustryIds.add(entry.id)
  }
  const industryEntries = industryCatalog.filter((entry) => selectedIndustryIds.has(entry.id))
  const primaryIndustryImage = industryEntries.length
    ? industryVisualById[industryEntries[0].id]
    : siteAsset('/legacy/images/services-industries/industries/Media-and-Ent.jpg')

  const industryBullets = caseItems
    .flatMap((item) => [item.outcome, item.excerpt])
    .filter(Boolean)
    .slice(0, 4)
  while (industryBullets.length < 4) industryBullets.push('Outcome-led delivery aligned to business KPIs.')

  return (
    <>
      <BodyPageClass className="page-servicedel-v5 theme-v2-page" />
      <div className="cms-page-content">
        <InnerPageHero
          overlay="v5"
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Services' },
          ]}
          tag="SERVICES"
          title="Enterprise-Grade"
          highlight="Services"
          subtitle="Accelerate growth with industry-aligned consulting, engineering, and managed delivery capabilities."
          ctas={[
            { label: 'Start a Conversation', href: '/#contact', variant: 'v5-primary' },
            { label: 'Explore Case Studies', href: '/case-studies', variant: 'v5-outline' },
          ]}
        />

        {serviceItems.length ? (
          <section className="services-parallax-section theme-v2-section home-v2-purple-band home-v2-section--grid py-5">
            <div className="container">
              <div className="row justify-content-center text-center mb-4">
                <div className="col-xl-9">
                  <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                    Our Approach
                  </span>
                  <h2 className="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.12">
                    Delivery blueprint across our service portfolio
                  </h2>
                </div>
              </div>

              <div className="parallax-stack">
                {serviceItems.slice(0, 6).map((item, idx) => (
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
                          {item.tag || 'Service capability'}
                        </span>
                        <h3 className="parallax-title" data-gsap="textReveal" data-gsap-delay="0.18">
                          {item.title}
                        </h3>
                        {item.excerpt ? (
                          <p className="parallax-desc" data-gsap="fadeIn" data-gsap-delay="0.24">
                            {item.excerpt}
                          </p>
                        ) : null}
                        <a href={`/services/${item.slug}`} className="sd-pane-cta">
                          Explore service <i className="bi bi-arrow-right" aria-hidden="true"></i>
                        </a>
                      </div>
                      <div className={`col-lg-5 ${idx % 2 === 1 ? 'order-lg-1' : ''}`}>
                        <div className="parallax-visual-container">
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

        {topCaseStudies.length ? (
          <section className="sd-cases-section theme-v2-section">
            <div className="container">
              <div className="row align-items-end sd-section-header mb-0">
                <div className="col-lg-7">
                  <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                    Client Impact
                  </span>
                  <h2 className="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.12">
                    Case Studies
                  </h2>
                </div>
                <div className="col-lg-5 text-lg-end mt-3 mt-lg-0">
                  <a
                    href="/case-studies"
                    className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                    data-gsap="scaleIn"
                    data-gsap-delay="0.18"
                    data-gsap-hover="lift"
                  >
                    View All Case Studies <i className="bi bi-arrow-right"></i>
                  </a>
                </div>
              </div>
              <div className="row g-4 mt-4 align-items-stretch">
                {topCaseStudies.map((item, idx) => (
                  <div className="col-md-4 d-flex" key={item.slug}>
                    <article
                      className="sd-case-card w-100 position-relative"
                      data-gsap="cardReveal"
                      data-gsap-delay={String(0.08 + idx * 0.08)}
                      data-gsap-hover="lift"
                    >
                      <div className="sd-case-image">
                        <img
                          src={item.image}
                          alt={item.title}
                          width={640}
                          height={360}
                          loading="lazy"
                        />
                        <div className="sd-case-image-overlay"></div>
                      </div>
                      <div className="sd-case-body">
                        <span className="sd-case-tag">{item.industry}</span>
                        <h3 className="sd-case-title">{item.title}</h3>
                        <a href={`/case-studies/${item.slug}`} className="sd-case-cta stretched-link">
                          Read Full Story <i className="bi bi-arrow-right" aria-hidden="true"></i>
                        </a>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {industryEntries.length ? (
          <section className="sd-industries-section theme-v2-section">
            <div className="container position-relative z-1">
              <div className="row align-items-end sd-section-header mb-4">
                <div className="col-lg-7">
                  <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                    Accelerating Performance Across Core Industries
                  </span>
                  <h2 className="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.12">
                    Tailored Solutions
                  </h2>
                </div>
                <div className="col-lg-5 text-lg-end mt-3 mt-lg-0">
                  <a
                    href="/industries"
                    className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                    data-gsap="scaleIn"
                    data-gsap-delay="0.18"
                    data-gsap-hover="lift"
                  >
                    Explore All Industries <i className="bi bi-arrow-right"></i>
                  </a>
                </div>
              </div>
              <div className="sd-industry-grid">
                {industryEntries.map((entry, idx) => (
                  <a
                    key={entry.id}
                    href={`/industries#industry-${entry.id}`}
                    data-industry-id={entry.id}
                    data-gsap="scaleIn"
                    data-gsap-delay={String(0.06 + idx * 0.04)}
                    data-gsap-hover="lift"
                    className="sd-industry-card"
                  >
                    <div className="sd-industry-icon-box">
                      <i className={`bi ${entry.icon}`} aria-hidden="true"></i>
                    </div>
                    <span className="sd-industry-name">{entry.label}</span>
                  </a>
                ))}
              </div>
              <div className="sd-industry-bullets">
                <div className="sd-industry-tab-panel">
                  <div className="sd-industry-panel-copy" data-gsap="cardReveal" data-gsap-delay="0.08">
                    <span className="sd-pane-tag" data-gsap="fadeIn" data-gsap-delay="0.05">
                      Industry blueprint
                    </span>
                    <h3 className="sd-pane-title" data-gsap="textReveal" data-gsap-delay="0.12">
                      Solutions tuned for outcomes, compliance, and speed
                    </h3>
                    <p className="sd-pane-lead" data-gsap="fadeIn" data-gsap-delay="0.18">
                      Our teams combine platform depth and domain context to deliver measurable value in every vertical.
                    </p>
                    <div className="row g-4">
                      <div className="col-lg-6">
                        <ul className="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.22">
                          <li>
                            <span className="sd-bullet-dot"></span>
                            {industryBullets[0]}
                          </li>
                          <li>
                            <span className="sd-bullet-dot"></span>
                            {industryBullets[1]}
                          </li>
                        </ul>
                      </div>
                      <div className="col-lg-6">
                        <ul className="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.28">
                          <li>
                            <span className="sd-bullet-dot"></span>
                            {industryBullets[2]}
                          </li>
                          <li>
                            <span className="sd-bullet-dot"></span>
                            {industryBullets[3]}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <aside className="sd-industry-panel-visual" data-gsap="scaleIn" data-gsap-delay="0.16">
                    <img src={primaryIndustryImage} alt="Industry visual" loading="lazy" />
                  </aside>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {insightItems.length ? (
          <section className="sd-insights-section theme-v2-section">
            <div className="container">
              <div className="row align-items-end sd-section-header mb-0">
                <div className="col-lg-8">
                  <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                    Knowledge Hub
                  </span>
                  <h2 className="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.12">
                    Latest blogs and expert perspectives
                  </h2>
                </div>
                <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
                  <a
                    href="/blogs"
                    className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                    data-gsap="scaleIn"
                    data-gsap-delay="0.18"
                    data-gsap-hover="lift"
                  >
                    All Articles <i className="bi bi-arrow-right"></i>
                  </a>
                </div>
              </div>
              <div className="row g-4 mt-4 align-items-stretch">
                {insightItems.map((item, idx) => (
                  <div className="col-md-4 d-flex" key={item.slug}>
                    <article
                      className="sd-insight-card w-100 position-relative"
                      data-gsap="cardReveal"
                      data-gsap-delay={String(0.08 + idx * 0.08)}
                      data-gsap-hover="lift"
                    >
                      {item.image ? (
                        <div className="sd-insight-image">
                          <img src={item.image} alt={item.title} loading="lazy" />
                        </div>
                      ) : null}
                      <div className="sd-insight-body">
                        <span className="sd-insight-badge">{item.category}</span>
                        <h3 className="sd-insight-title">{item.title}</h3>
                        <a href={`/blogs/${item.slug}`} className="sd-insight-cta stretched-link">
                          Read Article <i className="bi bi-arrow-right" aria-hidden="true"></i>
                        </a>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>
      <style>{`
        body.page-servicedel-v5 .inner-page-hero {
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        body.page-servicedel-v5 .sd-case-title,
        body.page-servicedel-v5 .sd-insight-title {
          min-height: 3.2rem;
        }
        body.page-servicedel-v5 .services-parallax-section {
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        }
        body.page-servicedel-v5 .parallax-stack {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        body.page-servicedel-v5 .parallax-card {
          padding: clamp(1.5rem, 2.4vw, 2.5rem);
          border-radius: 24px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: linear-gradient(150deg, rgba(18, 25, 56, 0.96), rgba(9, 13, 34, 0.94));
          box-shadow: 0 20px 52px rgba(0, 0, 0, 0.4);
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        body.page-servicedel-v5 .parallax-card:hover {
          transform: translateY(-4px);
          border-color: rgba(59, 150, 255, 0.35);
          box-shadow: 0 28px 60px rgba(0, 0, 0, 0.52);
        }
        body.page-servicedel-v5 .home-v2-kicker { margin-bottom: 0.8rem; }
        body.page-servicedel-v5 .parallax-title {
          color: #fff;
          font-size: clamp(1.4rem, 2.2vw, 2rem);
          margin-bottom: 0.75rem;
        }
        body.page-servicedel-v5 .parallax-desc {
          color: rgba(255, 255, 255, 0.64);
          line-height: 1.65;
          margin-bottom: 1.1rem;
        }
        body.page-servicedel-v5 .parallax-visual-container {
          position: relative;
          border-radius: 18px;
          overflow: hidden;
          aspect-ratio: 4 / 3;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(0, 0, 0, 0.24);
        }
        body.page-servicedel-v5 .parallax-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 1;
          filter: saturate(1.02) contrast(1.03);
        }
        body.page-servicedel-v5 .parallax-visual-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 65% 80%, rgba(59, 150, 255, 0.24), transparent 55%);
          pointer-events: none;
        }
        body.page-servicedel-v5 .parallax-visual-badge {
          position: absolute;
          right: 12px;
          bottom: 12px;
          width: 46px;
          height: 46px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          color: #fff;
          font-weight: 800;
          font-size: 0.8rem;
          border: 1px solid rgba(147, 197, 253, 0.45);
          background: rgba(11, 18, 42, 0.78);
          backdrop-filter: blur(5px);
        }
      `}</style>
      <Script src={siteAsset('/legacy/js/service-tabs.js')} strategy="afterInteractive" />
    </>
  )
}
