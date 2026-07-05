import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'
import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type SideCard = {
  badge?: string
  title?: string
  excerpt?: string
  href?: string
  ctaLabel?: string
}

type Featured = SideCard & {
  image?: unknown
  imageUrl?: string
  ctaLabel?: string
}

export type HomeInsightsStripProps = {
  eyebrow?: string
  title?: string
  lead?: string
  featured?: Featured
  sideCards?: SideCard[]
}

const cardShellStyle = {
  background: '#161616',
  border: '1px solid rgba(255,255,255,0.1)',
} as const

export function HomeInsightsStrip({
  eyebrow = 'INSIGHTS & RESOURCES',
  title = 'Latest Insights & Resources',
  lead,
  featured,
  sideCards = [],
}: HomeInsightsStripProps) {
  const featuredImg = featured ? resolveBlockMediaUrl(featured.image as never, featured.imageUrl) : ''

  return (
    <div className="py-5" data-home-insights-section>
      <div className="container py-4">
        <div className="mb-5 text-start">
          <HomeSectionBadge className="mb-3">{eyebrow}</HomeSectionBadge>
          <h2 className="home-section-title display-3 mt-2 text-white" data-gsap="textReveal" data-gsap-delay="0.08">
            {title}
          </h2>
          {lead ? <p className="mt-2 text-white-50 fs-5">{lead}</p> : null}
        </div>

        <div className="row g-4 align-items-stretch">
          {featured?.title ? (
            <div className="col-lg-6">
              <div
                className="rounded-5 h-100 p-4 p-md-5 content-rounded-card home-insights-featured-card"
                style={cardShellStyle}
                data-gsap="cardReveal"
                data-gsap-delay="0.08"
                data-gsap-hover="lift"
              >
                <div className="d-flex flex-column gap-3 h-100">
                  {featured.badge ? (
                    <span className="badge rounded-pill v5-badge-outline align-self-start mb-1">{featured.badge}</span>
                  ) : null}
                  {featuredImg ? (
                    <div
                      className="home-insights-featured-media rounded-3 shadow-lg overflow-hidden position-relative flex-shrink-0"
                      style={{ border: '1px solid rgba(255,255,255,0.2)' }}
                    >
                      <img
                        src={featuredImg}
                        className="w-100 object-fit-cover home-insights-featured-img"
                        alt=""
                      />
                    </div>
                  ) : null}
                  <div className="home-insights-featured-body d-flex flex-column flex-grow-1">
                    <h3 className="fw-bold text-white mb-3 fs-2 home-insights-featured-title">{featured.title}</h3>
                    {featured.excerpt ? (
                      <p className="text-white-50 small mb-4 lh-base flex-grow-1 home-insights-featured-excerpt">
                        {featured.excerpt}
                      </p>
                    ) : null}
                    {featured.href ? (
                      <a
                        href={featured.href}
                        className="v5-btn-outline text-decoration-none w-100 motion-cta-button home-insights-featured-cta flex-shrink-0"
                      >
                        {featured.ctaLabel || 'Keep Reading'}
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {sideCards.length > 0 ? (
            <div className="col-lg-6">
              <div className="row g-4 h-100">
                {sideCards.map((card, i) => (
                  <div key={`${card.title}-${i}`} className="col-12">
                    <div
                      className="rounded-5 h-100 p-4 p-md-4 d-flex flex-column content-rounded-card home-insights-side-card"
                      style={cardShellStyle}
                      data-gsap="cardReveal"
                      data-gsap-delay="0.08"
                      data-gsap-hover="lift"
                    >
                      {card.badge ? (
                        <span className="badge rounded-pill v5-badge-outline mb-4 align-self-start">{card.badge}</span>
                      ) : null}
                      <h4 className="fw-bold text-white mb-3 lh-base">{card.title}</h4>
                      {card.excerpt ? (
                        <p className="text-white-50 small mb-4 flex-grow-1">{card.excerpt}</p>
                      ) : null}
                      {card.href ? (
                        <a
                          href={card.href}
                          className="mt-auto fw-bold small text-decoration-none"
                          style={{ color: '#3B96FF' }}
                        >
                          {card.ctaLabel || 'Keep Reading →'}
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
