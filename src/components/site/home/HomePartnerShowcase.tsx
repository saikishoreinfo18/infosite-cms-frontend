import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Logo = { image?: unknown; imageUrl?: string; alt?: string }

export type HomePartnerShowcaseProps = {
  title?: string
  lead?: string
  ctaLabel?: string
  ctaHref?: string
  logos?: Logo[]
}

export function HomePartnerShowcase({
  title = 'Partners',
  lead,
  ctaLabel = 'Explore Partnerships',
  ctaHref = '/technology',
  logos = [],
}: HomePartnerShowcaseProps) {
  return (
    <div className="py-5 position-relative partner_block">
      <div className="container py-4">
        <div className="row g-5 align-items-start">
          <div className="col-lg-5 text-start partner-sticky-title">
            <h2 className="home-section-title display-5 mb-3" data-gsap="textReveal" data-gsap-delay="0.08">
              {title}
            </h2>
            {lead ? <p className="home-section-lead text-white-50 mb-4">{lead}</p> : null}
            {ctaHref ? (
              <a
                href={ctaHref}
                className="v5-btn-outline text-decoration-none motion-cta-button"
                data-gsap="scaleIn"
                data-gsap-delay="0.1"
                data-gsap-hover="lift"
              >
                {ctaLabel}
              </a>
            ) : null}
          </div>
          <div className="col-lg-7">
            <div className="row g-3 g-md-4">
              {logos.map((logo, i) => {
                const src = resolveBlockMediaUrl(logo.image as never, logo.imageUrl)
                if (!src) return null
                return (
                  <div key={`${logo.alt}-${i}`} className="col-6 col-md-3">
                    <div
                      className="partner-box partner-logo-card"
                      data-gsap="scaleIn"
                      data-gsap-delay="0.08"
                      data-gsap-hover="lift"
                    >
                      <img
                        src={src}
                        alt={logo.alt || ''}
                        className="partner-logo-item img-fluid d-block mx-auto w-auto h-auto"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
