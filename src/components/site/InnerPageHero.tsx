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
  /** CMS eyebrow metadata; breadcrumbs provide the visible page context. */
  tag?: string | null
  title: string
  titleHtml?: boolean
  /** Optional h1 class override (default `inner-hero-title`). */
  titleClass?: string | null
  /** Optional second title line. */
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

function stripMarkup(value: string | null | undefined): string {
  if (!value) return ''
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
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
  tag: _tag,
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
  const safeTitle = stripMarkup(title)
  const safeHighlight = stripMarkup(highlight || '')
  const safeSubtitle = stripMarkup(subtitle || '')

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

            <h1 className={h1Class} data-gsap="textReveal" data-gsap-delay="0.1">
              {safeTitle}
              {safeHighlight ? <span className="inner-hero-title-accent d-block">{safeHighlight}</span> : null}
            </h1>

            {metaHtml?.trim() ? (
              <div className="inner-hero-meta-wrap" dangerouslySetInnerHTML={{ __html: metaHtml }} />
            ) : null}

            {safeSubtitle ? (
              <p className="inner-hero-subtitle" data-gsap="fadeIn" data-gsap-delay="0.16">
                {safeSubtitle}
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
                    <a
                      key={`${href}-${label}-${i}`}
                      href={href}
                      className={`${cls} motion-cta-button`}
                      data-gsap="scaleIn"
                      data-gsap-delay={String(Math.min(0.18 + i * 0.06, 0.3))}
                      data-gsap-hover="lift"
                    >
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
