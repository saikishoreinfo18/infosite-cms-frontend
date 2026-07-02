import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Industry = {
  name?: string
  description?: string
  icon?: unknown
  iconUrl?: string
}

export type HomeIndustriesShowcaseProps = {
  title?: string
  lead?: string
  industries?: Industry[]
}

const cardStyle = {
  background: '#161616',
  border: '1px solid rgba(255,255,255,0.15)',
  minHeight: '120px',
  transition: '0.3s',
  cursor: 'pointer',
} as const

export function HomeIndustriesShowcase({
  title = 'Industries',
  lead,
  industries = [],
}: HomeIndustriesShowcaseProps) {
  return (
    <div className="py-5 industrues_block industries-section px-0">
      <div className="container py-5">
        <div className="row g-5 align-items-start">
          <div className="col-lg-5 text-start industries-sticky-title">
            <h2 className="home-section-title display-5 mb-3" data-gsap="textReveal" data-gsap-delay="0.08">
              {title}
            </h2>
            {lead ? <p className="home-section-lead text-white-50 mb-0">{lead}</p> : null}
          </div>
          <div className="col-lg-7">
            <div className="row g-3">
              {industries.map((industry) => {
                const iconSrc = resolveBlockMediaUrl(industry.icon as never, industry.iconUrl)
                return (
                  <div key={industry.name} className="col-12">
                    <div className="p-4 rounded-4 d-flex align-items-center gap-4" style={cardStyle}>
                      {iconSrc ? (
                        <img
                          src={iconSrc}
                          alt={industry.name || ''}
                          className="industries-icon-img img-fluid d-block flex-shrink-0"
                        />
                      ) : null}
                      <div>
                        <h3 className="h5 fw-bold text-white mb-1">{industry.name}</h3>
                        {industry.description ? (
                          <p className="text-white-50 small mb-0">{industry.description}</p>
                        ) : null}
                      </div>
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
