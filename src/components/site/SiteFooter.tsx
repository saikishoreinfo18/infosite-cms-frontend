import Link from 'next/link'

import { resolveMediaURL } from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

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

/** Hubs with dedicated location pages — keys are normalized hub labels from CMS. */
const HUB_PAGE_LINKS: Record<string, string> = {
  'detroit (hq)': '/us/detroit',
  detroit: '/us/detroit',
  chennai: '/in/chennai',
}

function hubHref(city: string): string | undefined {
  const key = city.trim().toLowerCase()
  if (HUB_PAGE_LINKS[key]) return HUB_PAGE_LINKS[key]
  if (key.startsWith('detroit')) return '/us/detroit'
  if (key.startsWith('chennai')) return '/in/chennai'
  return undefined
}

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
  const getSocialIconSrc = (label?: string | null) => {
    const key = (label || '').trim().toLowerCase()
    if (key === 'linkedin') return resolvePublicAssetUrl('/figma-images/social-media-icons/linkedin.png')
    if (key === 'x' || key === 'twitter') return resolvePublicAssetUrl('/figma-images/social-media-icons/twitter.png')
    if (key === 'facebook') return resolvePublicAssetUrl('/figma-images/social-media-icons/facebook.png')
    return ''
  }
  return (
    <div className="footer-social-list d-flex gap-3 mt-3">
      {links.map((s, i) => {
        const iconClass =
          s.icon ||
          (s.label ? SOCIAL_ICON_MAP[s.label.toLowerCase()] : undefined) ||
          'bi bi-link-45deg'
        const imgSrc = getSocialIconSrc(s.label)
        const href = (s.href || '').trim()
        const isPlaceholder = !href || href === '#'
        const inner = imgSrc ? (
          <img src={imgSrc} alt={s.label || 'Social'} className="footer-social-icon-img" />
        ) : (
          <i className={iconClass} />
        )
        if (isPlaceholder) {
          return (
            <span
              key={`${s.href}-${i}`}
              className="social-icon-box footer-social-link d-flex align-items-center justify-content-center text-white opacity-50"
              aria-hidden
            >
              {inner}
            </span>
          )
        }
        return (
          <Link
            key={`${s.href}-${i}`}
            href={href}
            className="social-icon-box footer-social-link d-flex align-items-center justify-content-center text-white"
            aria-label={s.label || 'Social link'}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            {inner}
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
  const footerLogoSrc = logoUrl || resolvePublicAssetUrl('/figma-images/footer-logo.gif')

  return (
    <>
      {/* ── GET IN TOUCH ───────────────────────────────────────────────── */}
      <section
        className="py-5 position-relative home-v2-section--grid home-v2-dark-band get-touch-section"
        data-site-footer
        id="contact"
      >
        <div className="container py-4 py-md-5 position-relative z-2">
          <div className="row g-5 align-items-start">
            {/* Left — heading + global hubs */}
            <div className="col-lg-5 text-start get-touch-left">
              <span className="badge rounded-pill v5-badge-outline get-touch-badge mb-3">
                {contactSection?.eyebrow || 'GET IN TOUCH'}
              </span>

              <h2 className="display-3 fw-bold text-white mb-4 lh-sm get-touch-title">
                {contactSection?.title || 'Start a Conversation'}{' '}
                <span className="d-block">
                  that Drive{' '}
                  <span style={{ color: '#3B96FF' }}>
                    {contactSection?.highlight || 'Impact'}
                  </span>
                </span>
              </h2>

              <p className="text-white-50 mb-5 pe-lg-4 get-touch-copy">
                {contactSection?.description ||
                  'Ready to accelerate your digital transformation? Our experts are here to help you navigate the future'}
              </p>

              {/* Global Hubs grid */}
              <p className="text-white fw-bold mb-3 get-touch-hubs-title">
                Global Hubs
              </p>
              <div className="row g-2 g-md-3">
                {hubs.map((city) => {
                  const href = hubHref(city)
                  return (
                    <div key={city} className="col-6 d-flex align-items-center gap-2">
                      <i className="bi bi-geo-alt-fill flex-shrink-0" style={{ color: '#3B96FF', fontSize: '0.8rem' }} />
                      {href ? (
                        <Link
                          href={href}
                          className="small get-touch-hub text-decoration-none"
                          style={{ color: '#8ccfff', fontWeight: 600 }}
                        >
                          {city}
                        </Link>
                      ) : (
                        <span className="text-white-50 small get-touch-hub">{city}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Right — contact form */}
            {(contactSection?.form?.enabled ?? true) ? (
              <div className="col-lg-7">
                <div
                  className="p-4 rounded-4 get-touch-form-panel"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                  }}
                >
                  <form>
                    <div className="row text-start get-touch-form-grid">
                      <div className="col-md-6">
                        <label className="form-label text-white fw-semibold small mb-2 get-touch-label">First Name</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3 get-touch-input"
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
                        <label className="form-label text-white fw-semibold small mb-2 get-touch-label">Last Name</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3 get-touch-input"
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
                        <label className="form-label text-white fw-semibold small mb-2 get-touch-label">Work Email</label>
                        <input
                          type="email"
                          className="form-control text-white py-3 rounded-3 get-touch-input"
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
                        <label className="form-label text-white fw-semibold small mb-2 get-touch-label">Company</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3 get-touch-input"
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
                        <label className="form-label text-white fw-semibold small mb-2 get-touch-label">Job Title</label>
                        <input
                          type="text"
                          className="form-control text-white py-3 rounded-3 get-touch-input"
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
                        <label className="form-label text-white fw-semibold small mb-2 get-touch-label">How can we help?</label>
                        <textarea
                          className="form-control text-white py-3 rounded-3 get-touch-input"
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
                      <div className="col-12">
                        <button
                          type="submit"
                          className="v5-btn-outline text-decoration-none w-100 contact-send-button get-touch-submit"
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
                {footerLogoSrc || logoUrl ? (
                  <img
                    src={footerLogoSrc || logoUrl}
                    alt={logoAlt || siteName}
                    className="img-fluid footer-logo-img"
                  />
                ) : (
                  <span className="text-white fw-semibold fs-5">{siteName}</span>
                )}
              </div>
              <p className="text-white-50 mb-4 lh-lg footer-brand-copy">
                {brandText}
              </p>
              <p className="text-white fw-bold mb-2 footer-locations-title">
                Global Locations
              </p>
              <p className="text-white-50 mb-0 footer-locations-copy">
                {locations}
              </p>
            </div>

            {/* CMS-driven link columns */}
            {columns.length
              ? columns.map((col, idx) => {
                  const isLast = idx === columns.length - 1
                  return (
                    <div
                      className={`footer-nav-col ${isLast ? 'col-lg-3 col-md-4' : 'col-lg-2 col-md-4 col-6'}`}
                      key={`${col.title}-${idx}`}
                    >
                      <h5 className="text-white fw-bold mb-4 footer-col-title">
                        {col.title}
                      </h5>
                      {String(col.title || '').trim().toLowerCase() === 'contact' ? (
                        <p className="mb-0 footer-contact-address">
                          Detroit (HQ) 123 Innovation Dr, Detroit, MI
                        </p>
                      ) : (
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
                      )}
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
            className="mt-5 pt-4 footer-legal-row"
            style={{ borderTop: `1px solid ${a.borderTop}` }}
          >
            <div className="row align-items-center">
              <div className="col-md-6 text-center text-md-start">
                <p className="small text-white-50 mb-0 footer-legal-copy">
                  {copyright || `© ${year} ${siteName}. All rights reserved`}
                </p>
              </div>
              <div className="col-md-6 text-center text-md-end mt-3 mt-md-0">
                {legal.map((l, i) => (
                  <Link
                    key={`${l.href}-${i}`}
                    href={l.href || '#'}
                    className={`small text-white-50 text-decoration-none footer-legal-link${i < legal.length - 1 ? ' me-4' : ''}`}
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
