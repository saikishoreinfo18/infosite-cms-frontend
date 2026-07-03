import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'
import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Stat = {
  icon?: unknown
  iconUrl?: string
  value?: string
  label?: string
  alt?: string
}

export type HomeJoinTeamProps = {
  eyebrow?: string
  title?: string
  titleHighlight?: string
  body?: string
  ctaLabel?: string
  ctaHref?: string
  stats?: Stat[]
}

export function HomeJoinTeam({
  eyebrow = 'JOIN OUR TEAM',
  title = 'Build the',
  titleHighlight = 'Future',
  body,
  ctaLabel = 'Get Started',
  ctaHref = '/careers',
  stats = [],
}: HomeJoinTeamProps) {
  return (
    <div className="py-5 text-white">
      <div className="container py-4">
        <div className="row g-5 align-items-start">
          <div className="col-lg-5">
            <HomeSectionBadge>{eyebrow}</HomeSectionBadge>
            <h2 className="home-section-title display-4 mb-4" data-gsap="textReveal" data-gsap-delay="0.08">
              {title}{' '}
              <span
                style={{
                  background: '#3B96FF',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {titleHighlight}
              </span>{' '}
              with Us
            </h2>
            {body ? <p className="text-white-50 mb-4 join-team-copy">{body}</p> : null}
            {ctaHref ? (
              <a
                href={ctaHref}
                className="v5-btn-outline text-decoration-none motion-cta-button join-team-cta"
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
              {stats.map((stat, i) => {
                const iconSrc = resolveBlockMediaUrl(stat.icon as never, stat.iconUrl)
                return (
                  <div key={`${stat.label}-${i}`} className="col-6">
                    <div className="p-4 rounded-4 h-100 text-center join-team-stat-card">
                      {iconSrc ? (
                        <img
                          src={iconSrc}
                          alt={stat.alt || stat.label || ''}
                          className="join-team-stat-icon img-fluid d-block mx-auto mb-2"
                        />
                      ) : null}
                      <div className="fs-3 fw-bold text-white mb-1">{stat.value}</div>
                      <div className="small text-white-50">{stat.label}</div>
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
