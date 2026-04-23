import { Fragment, type ReactNode } from 'react'

export type InnerHeroBreadcrumb = { label: string; href?: string | null }

export type InnerHeroCTA = {
  label: string
  href?: string | null
  variant?: string | null
  className?: string | null
}

export type InnerPageHeroProps = {
  video?: string | null
  overlay?: 'default' | 'v5' | null
  breadcrumbs?: InnerHeroBreadcrumb[] | null
  /** Shown as `.premium-tag` (maps from CMS “eyebrow”). */
  tag?: string | null
  title: string
  titleHtml?: boolean
  /** Optional h1 class override (default `inner-hero-title`). */
  titleClass?: string | null
  /** Second title line with gradient styling (`.text-blue-highlight`). */
  highlight?: string | null
  subtitle?: string | null
  subtitleHtml?: boolean
  metaHtml?: string | null
  ctas?: InnerHeroCTA[] | null
  /** Optional slot rendered inside the hero section (e.g. trusted-by logos). */
  trustedBySlot?: ReactNode
}

const CTA_CLASS_MAP: Record<string, string> = {
  primary: 'v5-btn-primary text-decoration-none',
  outline: 'v5-btn-outline text-decoration-none',
  'v5-primary': 'v5-btn-primary text-decoration-none',
  'v5-outline': 'v5-btn-outline text-decoration-none',
}

/** Match `includes/hero-inner.php` default when path is empty. */
export function defaultInnerHeroVideoSrc(): string {
  return '/legacy/images/media/Banner1.mp4'
}

export function normalizeInnerHeroVideoSrc(src: string | null | undefined): string {
  const fallback = defaultInnerHeroVideoSrc()
  if (src == null || String(src).trim() === '') return fallback
  const s = String(src).trim()
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('/')) return s
  if (s.startsWith('legacy/')) return `/${s}`
  if (s.startsWith('images/')) return `/legacy/${s}`
  return `/${s.replace(/^\/+/, '')}`
}

function BreadcrumbsNav({ items }: { items: InnerHeroBreadcrumb[] }) {
  if (!items.length) return null
  return (
    <nav className="dark-breadcrumb mb-3" aria-label="breadcrumb">
      {items.map((crumb, i) => {
        const isLast = i === items.length - 1
        const href = crumb.href?.trim()
        const label = crumb.label
        const showLink = Boolean(href) && !isLast
        return (
          <Fragment key={`${i}-${label}`}>
            {showLink ? <a href={href!}>{label}</a> : <span className={isLast ? 'current' : undefined}>{label}</span>}
            {!isLast ? <span className="separator mx-1">/</span> : null}
          </Fragment>
        )
      })}
    </nav>
  )
}

export function InnerPageHero({
  video,
  overlay = 'v5',
  breadcrumbs,
  tag,
  title,
  titleHtml,
  titleClass,
  highlight,
  subtitle,
  subtitleHtml,
  metaHtml,
  ctas,
  trustedBySlot,
}: InnerPageHeroProps) {
  const overlayVariant = overlay === 'default' ? 'default' : 'v5'
  const videoSrc = normalizeInnerHeroVideoSrc(video)
  const h1Class = titleClass?.trim() || 'inner-hero-title'

  return (
    <section className="inner-page-hero">
      <div className="inner-hero-video-wrap" aria-hidden="true">
        <video autoPlay muted loop playsInline preload="auto">
          <source src={videoSrc} type="video/mp4" />
        </video>
      </div>

      {overlayVariant === 'v5' ? (
        <>
          <div className="inner-hero-overlay inner-hero-overlay--v5" />
          <div className="inner-hero-grid-overlay" aria-hidden="true" />
          <div className="inner-hero-ambient" aria-hidden="true" />
        </>
      ) : (
        <div className="inner-hero-overlay inner-hero-overlay--standard" />
      )}

      <div className="container inner-hero-inner">
        <div className="row">
          <div className="col-lg-8 col-xl-7">
            {breadcrumbs?.length ? <BreadcrumbsNav items={breadcrumbs} /> : null}

            {tag ? <div className="premium-tag mb-4">{tag}</div> : null}

            <h1 className={h1Class}>
              {titleHtml ? (
                <>
                  <span dangerouslySetInnerHTML={{ __html: title }} />
                  {highlight ? <span className="text-blue-highlight d-block">{highlight}</span> : null}
                </>
              ) : (
                <>
                  {title}
                  {highlight ? <span className="text-blue-highlight d-block">{highlight}</span> : null}
                </>
              )}
            </h1>

            {metaHtml?.trim() ? (
              <div className="inner-hero-meta-wrap" dangerouslySetInnerHTML={{ __html: metaHtml }} />
            ) : null}

            {subtitle?.trim() ? (
              <p className="inner-hero-subtitle">
                {subtitleHtml ? <span dangerouslySetInnerHTML={{ __html: subtitle }} /> : subtitle}
              </p>
            ) : null}

            {ctas?.length ? (
              <div className="inner-hero-ctas d-flex flex-wrap gap-3 mt-4">
                {ctas.map((cta, i) => {
                  const label = cta.label || ''
                  const href = cta.href?.trim() || '#'
                  const extra = cta.className?.trim()
                  const variant = cta.variant || 'v5-primary'
                  const cls =
                    extra ||
                    (CTA_CLASS_MAP[variant] ?? CTA_CLASS_MAP['v5-primary'])
                  return (
                    <a key={`${href}-${label}-${i}`} href={href} className={cls}>
                      {label}
                    </a>
                  )
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {trustedBySlot}
    </section>
  )
}
