import Link from 'next/link'

import { resolveMediaURL } from '@/lib/mediaUrl'

type FooterLink = { label?: string | null; href?: string | null }
type Column = { title?: string | null; links?: FooterLink[] | null }
type ContactDetail = { label?: string | null; value?: string | null; icon?: string | null }
type Appearance = {
  background?: string | null
  borderTop?: string | null
  headingColor?: string | null
  linkColor?: string | null
}
type ContactSection = {
  eyebrow?: string | null
  title?: string | null
  highlight?: string | null
  description?: string | null
  details?: ContactDetail[] | null
  hubs?: string[] | null
  form?: { enabled?: boolean | null; submitLabel?: string | null } | null
}
type Brand = { description?: string | null; locations?: string | null }

type Props = {
  siteName: string
  logoAlt: string
  logoUrl?: string
  columns: Column[]
  copyright?: string | null
  legalLinks?: FooterLink[] | null
  socialLinks?: { label?: string | null; href?: string | null; icon?: string | null }[]
  appearance?: Appearance | null
  contactSection?: ContactSection | null
  brand?: Brand | null
}

const defaultAppearance = {
  background: '#02040a',
  borderTop: 'rgba(255,255,255,0.08)',
  headingColor: '#ffffff',
  linkColor: '#e2e8f0',
} as const

type ResolvedAppearance = {
  background: string
  borderTop: string
  headingColor: string
  linkColor: string
}

const DEFAULT_HUBS = ['Detroit (HQ)', 'Austin', 'San Jose', 'Hyderabad', 'Chennai', 'Atlanta']
const DEFAULT_LOCATIONS = 'Detroit (HQ) • Austin • Atlanta • Costa Rica • Hyderabad • Chennai'

function solidColor(value: string | null | undefined, fallback: string) {
  return value == null || value === '' ? fallback : value
}

const SOCIAL_ICON_MAP: Record<string, string> = {
  linkedin: 'bi bi-linkedin',
  twitter: 'bi bi-twitter-x',
  x: 'bi bi-twitter-x',
  facebook: 'bi bi-facebook',
  instagram: 'bi bi-instagram',
  youtube: 'bi bi-youtube',
}

function SocialLinks({
  links,
}: {
  links: { label?: string | null; href?: string | null; icon?: string | null }[]
}) {
  if (!links.length) return null
  return (
    <div className="d-flex gap-3 mt-3">
      {links.map((s, i) => {
        const iconClass =
          s.icon ||
          (s.label ? SOCIAL_ICON_MAP[s.label.toLowerCase()] : undefined) ||
          'bi bi-link-45deg'
        return (
          <Link
            key={`${s.href}-${i}`}
            href={s.href || '#'}
            className="social-icon-box d-flex align-items-center justify-content-center text-white rounded-circle"
            aria-label={s.label || 'Social link'}
            style={{
              width: 38,
              height: 38,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
              fontSize: '1rem',
            }}
          >
            <i className={iconClass} />
          </Link>
        )
      })}
    </div>
  )
}

export function SiteFooter({
  siteName,
  logoAlt,
  logoUrl,
  columns,
  copyright,
  legalLinks,
  socialLinks = [],
  appearance,
  contactSection,
  brand,
}: Props) {
  const merged = { ...defaultAppearance, ...(appearance || {}) }
  const a: ResolvedAppearance = {
    background: solidColor(merged.background, defaultAppearance.background),
    borderTop: solidColor(merged.borderTop, defaultAppearance.borderTop),
    headingColor: solidColor(merged.headingColor, defaultAppearance.headingColor),
    linkColor: solidColor(merged.linkColor, defaultAppearance.linkColor),
  }
  const year = new Date().getFullYear()
  const hubs = contactSection?.hubs?.length ? contactSection.hubs : DEFAULT_HUBS
  const locations = brand?.locations || DEFAULT_LOCATIONS

  const legal = legalLinks?.length
    ? legalLinks
    : [
        { label: 'Privacy Policy', href: '#' },
        { label: 'Terms', href: '#' },
      ]

  const brandText =
    brand?.description ||
    'A Women-Owned Minority Business Enterprise enabling clients\' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms'

  return (
    <>
      {/* ── GET IN TOUCH ───────────────────────────────────────────────── */}
      <section
        className="py-5 position-relative"
        data-site-footer
        id="contact"
        style={{ backgroundColor: a.background, borderTop: `1px solid ${a.borderTop}` }}
      >
        <div className="container py-4 py-md-5 position-relative z-2">
          <div className="row g-5 align-items-start">
            {/* Left — heading + global hubs */}
            <div className="col-lg-5 text-start">
              <span
                className="badge rounded-pill mb-3 px-3 py-2 fw-medium bg-transparent"
                style={{ letterSpacing: '0.5px', border: '1px solid #3B96FF', color: '#3B96FF' }}
              >
                {contactSection?.eyebrow || 'GET IN TOUCH'}
              </span>

              <h2 className="display-3 fw-bold text-white mb-4 lh-sm">
                {contactSection?.title || 'Start a Conversation'}{' '}
                <span className="d-block">
                  that Drive{' '}
                  <span style={{ color: '#3B96FF' }}>
                    {contactSection?.highlight || 'Impact'}
                  </span>
                </span>
              </h2>

              <p className="text-white-50 mb-5 pe-lg-4" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
                {contactSection?.description ||
                  'Ready to accelerate your digital transformation? Our experts are here to help you navigate the future'}
              </p>

              {/* Global Hubs grid */}
              <p
                className="text-white fw-bold mb-3"
                style={{ fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}
              >
                Global Hubs
              </p>
              <div className="row g-2 g-md-3">
                {hubs.map((city) => (
                  <div key={city} className="col-6 d-flex align-items-center gap-2">
                    <i className="bi bi-geo-alt-fill flex-shrink-0" style={{ color: '#3B96FF', fontSize: '0.8rem' }} />
                    <span className="text-white-50 small">{city}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — contact form */}
            {(contactSection?.form?.enabled ?? true) ? (
              <div className="col-lg-7">
                <div
                  className="p-4 p-md-5 rounded-4"
                  style={{
                    background: 'rgba(10, 12, 28, 0.65)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                  }}
                >
                  <form>
                    <div className="row g-4 text-start">
                      <div className="col-md-6">
                        <label className="form-label text-white fw-semibold small mb-2">First Name</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3"
                          placeholder="John"
                          suppressHydrationWarning
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            borderColor: 'rgba(255,255,255,0.10)',
                            fontSize: '0.95rem',
                          }}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-white fw-semibold small mb-2">Last Name</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3"
                          placeholder="Doe"
                          suppressHydrationWarning
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            borderColor: 'rgba(255,255,255,0.10)',
                            fontSize: '0.95rem',
                          }}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label text-white fw-semibold small mb-2">Work Email</label>
                        <input
                          type="email"
                          className="form-control text-white py-3 rounded-3"
                          placeholder="john@company.com"
                          suppressHydrationWarning
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            borderColor: 'rgba(255,255,255,0.10)',
                            fontSize: '0.95rem',
                          }}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-white fw-semibold small mb-2">Company</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3"
                          placeholder="Company Name"
                          suppressHydrationWarning
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            borderColor: 'rgba(255,255,255,0.10)',
                            fontSize: '0.95rem',
                          }}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-white fw-semibold small mb-2">Job Title</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3"
                          placeholder="Manager"
                          suppressHydrationWarning
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            borderColor: 'rgba(255,255,255,0.10)',
                            fontSize: '0.95rem',
                          }}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label text-white fw-semibold small mb-2">How can we help?</label>
                        <textarea
                          className="form-control text-white py-3 rounded-3"
                          rows={4}
                          placeholder="Tell us about your project..."
                          suppressHydrationWarning
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            borderColor: 'rgba(255,255,255,0.10)',
                            fontSize: '0.95rem',
                            resize: 'none',
                          }}
                        />
                      </div>
                      <div className="col-12 mt-2">
                        <button
                          type="submit"
                          className="v5-btn-outline text-decoration-none w-100 contact-send-button"
                          suppressHydrationWarning
                          style={{ justifyContent: 'center' }}
                        >
                          {contactSection?.form?.submitLabel || 'Sent Message'}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <footer
        className="site-footer-main text-white pt-5 pb-3"
        style={{
          backgroundColor: a.background,
          color: a.linkColor,
          borderTop: `1px solid ${a.borderTop}`,
        }}
      >
        <div className="container">
          <div className="row g-5">
            {/* Brand + GLOBAL LOCATIONS */}
            <div className="col-lg-4 col-md-12">
              <div className="mb-4">
                {logoUrl ? (
                  <img src={logoUrl} alt={logoAlt || siteName} className="img-fluid footer-logo-img" style={{ maxHeight: 44 }} />
                ) : (
                  <span className="text-white fw-semibold fs-5">{siteName}</span>
                )}
              </div>
              <p className="text-white-50 mb-4 lh-lg" style={{ maxWidth: 340, fontSize: '0.9rem' }}>
                {brandText}
              </p>
              <p
                className="text-white fw-bold mb-2"
                style={{ fontSize: '0.78rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}
              >
                Global Locations
              </p>
              <p className="text-white-50 mb-0" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
                {locations}
              </p>
            </div>

            {/* CMS-driven link columns */}
            {columns.length
              ? columns.map((col, idx) => {
                  const isLast = idx === columns.length - 1
                  return (
                    <div
                      className={isLast ? 'col-lg-3 col-md-4' : 'col-lg-2 col-md-4 col-6'}
                      key={`${col.title}-${idx}`}
                    >
                      <h5 className="text-white fw-bold mb-4 h6" style={{ letterSpacing: '0.02em' }}>
                        {col.title}
                      </h5>
                      <ul className="list-unstyled footer-links mb-0">
                        {(col.links || []).map((l, i) => (
                          <li key={`${l.href}-${i}`} className="mb-3">
                            <Link
                              href={l.href || '#'}
                              className="text-white-50 text-decoration-none footer-link-item"
                            >
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      {/* Social icons appear after the last column (Contact) */}
                      {isLast && socialLinks && socialLinks.length > 0 ? (
                        <SocialLinks links={socialLinks} />
                      ) : null}
                    </div>
                  )
                })
              : null}

            {/* Fallback: social in brand col when no CMS columns */}
            {!columns.length && socialLinks && socialLinks.length > 0 ? (
              <SocialLinks links={socialLinks} />
            ) : null}
          </div>

          {/* Legal bar */}
          <div
            className="mt-5 pt-4"
            style={{ borderTop: `1px solid ${a.borderTop}` }}
          >
            <div className="row align-items-center">
              <div className="col-md-6 text-center text-md-start">
                <p className="small text-white-50 mb-0">
                  {copyright || `© ${year} ${siteName}. All rights reserved`}
                </p>
              </div>
              <div className="col-md-6 text-center text-md-end mt-3 mt-md-0">
                {legal.map((l, i) => (
                  <Link
                    key={`${l.href}-${i}`}
                    href={l.href || '#'}
                    className={`small text-white-50 text-decoration-none${i < legal.length - 1 ? ' me-4' : ''}`}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}

type FetchFooterProps = {
  footer?: unknown
  siteSettings?: unknown
}

export function buildSiteFooterProps({ footer, siteSettings }: FetchFooterProps): Props {
  const f = (footer ?? null) as Record<string, unknown> | null
  const ss = (siteSettings ?? null) as Record<string, unknown> | null
  const appearance = (f?.appearance as Appearance) || {}
  const logo = ss?.logo as { url?: string } | number | undefined
  const logoUrl = typeof logo === 'object' && logo ? resolveMediaURL(logo) : undefined
  return {
    siteName: (ss?.siteName as string) || 'Info Services',
    logoAlt: (ss?.logoAlt as string) || (ss?.siteName as string) || 'Info Services',
    logoUrl,
    columns: (Array.isArray(f?.columns) ? f?.columns : []) as Column[],
    copyright: (f?.copyright as string) || undefined,
    legalLinks: (Array.isArray(f?.legalLinks) ? f?.legalLinks : []) as FooterLink[],
    socialLinks: Array.isArray(f?.socialLinks) ? (f?.socialLinks as Props['socialLinks']) : [],
    appearance,
    contactSection: (f?.contactSection as ContactSection) || {},
    brand: (f?.brand as Brand) || {},
  }
}
