import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'
import { HomeImpactStyles } from './HomeImpactStyles'
import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type ImpactCard = {
  tag?: string
  metric?: string
  metricIcon?: string
  title?: string
  excerpt?: string
  href?: string
  image?: unknown
  imageUrl?: string
}

export type HomeImpactResourcesProps = {
  eyebrow?: string
  title?: string
  featuredCard?: ImpactCard
  blogCard?: ImpactCard
  useCaseCard?: ImpactCard
  whitepaperCard?: ImpactCard
}

function ImpactPill({ tag }: { tag?: string }) {
  if (!tag) return null
  return <span className="impact-pill-outline">{tag}</span>
}

function FeaturedCard({ card }: { card?: ImpactCard }) {
  if (!card?.title) return null
  const img = resolveBlockMediaUrl(card.image as never, card.imageUrl)
  return (
    <div className="col-md-6 impact-col-left">
      <div
        className="card impact-card h-100 overflow-hidden border-0 shadow-lg"
        data-gsap="cardReveal"
        data-gsap-delay="0.08"
        data-gsap-hover="lift"
      >
        {img ? (
          <div className="impact-img impact-img-main border-0">
            <img src={img} alt="" className="impact-img-photo" loading="lazy" decoding="async" />
          </div>
        ) : null}
        <div className="card-body p-4 p-md-4 d-flex flex-column justify-content-between">
          <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <ImpactPill tag={card.tag} />
              {card.metric ? (
                <span className="impact-metric">
                  <i className={`bi ${card.metricIcon || 'bi-graph-down-arrow'}`} aria-hidden="true" />
                  {card.metric}
                </span>
              ) : null}
            </div>
            <h3 className="fw-bold text-white mb-3">{card.title}</h3>
            {card.excerpt ? <p className="text-white-50 mb-4 small">{card.excerpt}</p> : null}
          </div>
          {card.href ? (
            <a
              href={card.href}
              className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button align-self-start"
            >
              Explore the Impact
            </a>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function BlogBannerCard({ card }: { card?: ImpactCard }) {
  if (!card?.title) return null
  const img = resolveBlockMediaUrl(card.image as never, card.imageUrl)
  return (
    <div
      className="card impact-card overflow-hidden border-0 shadow-lg"
      style={{ minHeight: '200px' }}
      data-gsap="cardReveal"
      data-gsap-delay="0.08"
      data-gsap-hover="lift"
    >
      <div className="row g-0 h-100 align-items-stretch">
        {img ? (
          <div className="col-sm-5 position-relative" style={{ minHeight: '200px' }}>
            <img
              src={img}
              className="w-100 h-100 object-fit-cover"
              style={{ position: 'absolute', inset: 0, objectPosition: 'top center' }}
              alt=""
            />
          </div>
        ) : null}
        <div className="col-sm-7">
          <div className="p-4 p-md-4 d-flex flex-column justify-content-center h-100">
            <ImpactPill tag={card.tag} />
            <h3 className="fw-bold text-white mb-2 mt-2 fs-5">{card.title}</h3>
            {card.excerpt ? <p className="text-white-50 small mb-3">{card.excerpt}</p> : null}
            {card.href ? (
              <a href={card.href} className="impact-inline-link small">
                Keep Reading <i className="bi bi-arrow-right" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

function SmallImpactCard({ card }: { card?: ImpactCard }) {
  if (!card?.title) return null
  const img = resolveBlockMediaUrl(card.image as never, card.imageUrl)
  return (
    <div className="col-6">
      <div
        className="card impact-card h-100 overflow-hidden border-0 shadow-lg"
        data-gsap="cardReveal"
        data-gsap-delay="0.08"
        data-gsap-hover="lift"
      >
        {img ? (
          <div className="impact-img impact-img-sm border-0">
            <img src={img} alt="" className="impact-img-photo" loading="lazy" decoding="async" />
          </div>
        ) : null}
        <div className="card-body p-3 p-md-4 d-flex flex-column">
          <ImpactPill tag={card.tag} />
          <h3 className="fw-bold text-white mb-2 mt-2 fs-6">{card.title}</h3>
          {card.excerpt ? <p className="text-white-50 small mb-3 flex-grow-1">{card.excerpt}</p> : null}
          {card.href ? (
            <a href={card.href} className="impact-inline-link small mt-auto">
              {card.tag?.toLowerCase() === 'whitepaper' ? 'Download' : 'Read'} <i className="bi bi-arrow-right" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function HomeImpactResources({
  eyebrow = 'RESOURCES',
  title = 'Impact That Matters',
  featuredCard,
  blogCard,
  useCaseCard,
  whitepaperCard,
}: HomeImpactResourcesProps) {
  return (
    <div className="py-5 position-relative impact-section" data-home-impact-section>
      <HomeImpactStyles />
      <div className="container position-relative z-2">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-5">
          <div className="mb-4 mb-md-0">
            <HomeSectionBadge>{eyebrow}</HomeSectionBadge>
            <h2 className="home-section-title display-3 mb-0" data-gsap="textReveal" data-gsap-delay="0.08">
              {title}
            </h2>
          </div>
        </div>
        <div className="row g-4 align-items-stretch mt-3 impact-grid">
          <FeaturedCard card={featuredCard} />
          <div className="col-md-6 d-flex flex-column gap-4 impact-col-right">
            <BlogBannerCard card={blogCard} />
            <div className="row g-4">
              <SmallImpactCard card={useCaseCard} />
              <SmallImpactCard card={whitepaperCard} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
