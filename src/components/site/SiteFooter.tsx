import Link from 'next/link'
 
import { GetInTouchForm } from '@/components/forms/GetInTouchForm'
import {
  FOOTER_HQ_ADDRESS_LINE,
  GLOBAL_HUB_LABELS,
  GLOBAL_LOCATIONS_LINE,
} from '@/lib/contactLocations'
import { fixMojibakeText } from '@/lib/fixMojibake'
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
  titleSubline?: string | null
  highlight?: string | null
  highlightColor?: string | null
  description?: string | null
  hubsTitle?: string | null
  hubs?: Array<{ label?: string | null; href?: string | null } | string> | null
  details?: ContactDetail[] | null
  contactColumnAddress?: string | null
  form?: { enabled?: boolean | null; submitLabel?: string | null } | null
}
type Brand = {
  description?: string | null
  locationsTitle?: string | null
  locations?: string | null
}
 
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
 
const DEFAULT_HUBS = GLOBAL_HUB_LABELS.map((label) => ({ label, href: defaultHubHref(label) }))
const DEFAULT_LOCATIONS = GLOBAL_LOCATIONS_LINE
 
function defaultHubHref(label: string): string | undefined {
  const key = label.trim().toLowerCase()
  if (key.includes('detroit')) return '/us/detroit'
  return undefined
}
 
function resolveHubEntries(contactSection?: ContactSection | null): Array<{ label: string; href?: string }> {
  const raw = contactSection?.hubs
  if (!raw?.length) return DEFAULT_HUBS
 
  const entries: Array<{ label: string; href?: string }> = []
  for (const item of raw) {
    if (typeof item === 'string') {
      const label = item.trim()
      if (label) entries.push({ label, href: defaultHubHref(label) })
      continue
    }
    const label = String(item?.label || '').trim()
    if (!label) continue
    const href = String(item?.href || '').trim() || defaultHubHref(label)
    entries.push({ label, ...(href ? { href } : {}) })
  }
  return entries.length ? entries : DEFAULT_HUBS
}
 
function resolveContactColumnAddress(contactSection?: ContactSection | null): string {
  const fromField = String(contactSection?.contactColumnAddress || '').trim()
  if (fromField) return fromField
  const fromDetails = contactSection?.details?.find(
    (row) => String(row.label || '').trim().toLowerCase() === 'hq address',
  )?.value
  if (fromDetails) return String(fromDetails)
  return FOOTER_HQ_ADDRESS_LINE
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
 
const DEFAULT_SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/info-services', icon: 'bi bi-linkedin' },
  { label: 'Instagram', href: 'https://instagram.com', icon: 'bi bi-instagram' },
  { label: 'YouTube', href: 'https://youtube.com', icon: 'bi bi-youtube' },
]
 
function SocialLinks({
  links,
}: {
  links?: { label?: string | null; href?: string | null; icon?: string | null }[]
}) {
  const items = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/info-services' },
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'YouTube', href: 'https://youtube.com' },
  ]
 
  const renderFigmaSvgIcon = (label: string) => {
    const key = label.toLowerCase()
    if (key === 'linkedin') {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="4" fill="#FFFFFF" />
          <path
            d="M6.5 9.5H9.5V18H6.5V9.5ZM8 6C7.17 6 6.5 6.67 6.5 7.5C6.5 8.33 7.17 9 8 9C8.83 9 9.5 8.33 9.5 7.5C9.5 6.67 8.83 6 8 6ZM11 9.5H13.8V10.7C14.2 10 15.2 9.3 16.6 9.3C19.3 9.3 20 10.9 20 13.5V18H17V13.9C17 12.6 16.6 11.7 15.4 11.7C14.4 11.7 13.8 12.4 13.8 13.6V18H11V9.5Z"
            fill="#0A1024"
          />
        </svg>
      )
    }
    if (key === 'instagram' || key === 'insta') {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="2" width="20" height="20" rx="6" stroke="#FFFFFF" strokeWidth="2" fill="none" />
          <circle cx="12" cy="12" r="4.5" stroke="#FFFFFF" strokeWidth="2" fill="none" />
          <circle cx="17" cy="7" r="1.3" fill="#FFFFFF" />
        </svg>
      )
    }
    if (key === 'youtube') {
      return (
        <svg width="21" height="15" viewBox="0 0 26 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="26" height="18" rx="6" fill="#FFFFFF" />
          <path d="M10.5 5.5L17.5 9L10.5 12.5V5.5Z" fill="#0A1024" />
        </svg>
      )
    }
    return null
  }
 
  return (
    <div className="footer-social-list d-flex align-items-center gap-2.5 mt-3" style={{ marginLeft: '-3px' }}>
      {items.map((s, i) => {
        const href = (s.href || '').trim()
        return (
          <Link
            key={`${s.label}-${i}`}
            href={href || '#'}
            className="social-icon-box footer-social-link d-flex align-items-center justify-content-center"
            aria-label={s.label || 'Social link'}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
            style={{ textDecoration: 'none', transition: 'transform 0.2s ease, opacity 0.2s ease' }}
          >
            {renderFigmaSvgIcon(s.label)}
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
  const hubs = resolveHubEntries(contactSection)
  const locations = brand?.locations || DEFAULT_LOCATIONS
  const locationsTitle = brand?.locationsTitle || 'Global Locations'
  const contactColumnAddress = resolveContactColumnAddress(contactSection)
  const highlightColor = contactSection?.highlightColor || '#3B96FF'
 
  const legal = legalLinks?.length
    ? legalLinks
    : [{ label: 'Privacy Policy', href: '/privacy-policy' }]
 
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
                  {contactSection?.titleSubline || 'that Drive'}{' '}
                  <span style={{ color: highlightColor }}>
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
                {contactSection?.hubsTitle || 'Global Hubs'}
              </p>
              <div className="row g-2 g-md-3">
                {hubs.map((hub) => {
                  const href = hub.href
                  return (
                    <div key={hub.label} className="col-6 d-flex align-items-center gap-2">
                      <i className="bi bi-geo-alt-fill flex-shrink-0" style={{ color: highlightColor, fontSize: '0.8rem' }} />
                      {href ? (
                        <Link
                          href={href}
                          className="small get-touch-hub text-decoration-none"
                          style={{ color: '#8ccfff', fontWeight: 600 }}
                        >
                          {hub.label}
                        </Link>
                      ) : (
                        <span className="text-white-50 small get-touch-hub">{hub.label}</span>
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
                  <GetInTouchForm submitLabel={contactSection?.form?.submitLabel} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>
 
      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <footer
        className="site-footer-main text-white pt-4 pb-3"
        style={{
          backgroundColor: a.background,
          color: a.linkColor,
          borderTop: `1px solid ${a.borderTop}`,
        }}
      >
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-start">
            {/* Brand + GLOBAL LOCATIONS (Left Column - 5 cols) */}
            <div className="col-lg-5 col-md-12">
              <div className="mb-3 d-flex align-items-center" style={{ minHeight: '34px' }}>
                {footerLogoSrc || logoUrl ? (
                  <img
                    src={footerLogoSrc || logoUrl}
                    alt={logoAlt || siteName}
                    className="img-fluid footer-logo-img"
                    style={{ maxHeight: '34px', width: 'auto', display: 'block' }}
                  />
                ) : (
                  <span className="text-white fw-semibold fs-5">{siteName}</span>
                )}
              </div>
              <p className="text-white-50 mb-3 footer-brand-copy" style={{ maxWidth: '430px', fontSize: '0.93rem', lineHeight: '1.55' }}>
                {brandText}
              </p>
              <p className="text-white fw-bold mb-1.5 footer-locations-title" style={{ letterSpacing: '0.5px', fontSize: '0.9rem' }}>
                {locationsTitle}
              </p>
              <p className="text-white-50 mb-0 footer-locations-copy" style={{ fontSize: '0.88rem', lineHeight: '1.5' }}>
                {locations}
              </p>
            </div>
 
            {/* CMS-driven link columns (Right Pushed - 7 cols) */}
            <div className="col-lg-7 col-md-12">
              <div className="d-flex flex-wrap justify-content-between justify-content-lg-end gap-4 gap-xl-5">
                {columns.length
                  ? columns.map((col, idx) => {
                      const isLast = idx === columns.length - 1
                      return (
                        <div
                          className="footer-nav-col"
                          key={`${col.title}-${idx}`}
                          style={{ minWidth: '150px' }}
                        >
                          <h5 className="text-white fw-bold mb-3 footer-col-title d-flex align-items-center" style={{ minHeight: '34px', fontSize: '1.1rem' }}>
                            {col.title}
                          </h5>
                          {String(col.title || '').trim().toLowerCase() === 'contact' ? (
                            <div className="footer-contact-block">
                              <p className="mb-2.5 text-white-50 footer-contact-address" style={{ fontSize: '0.92rem', lineHeight: '1.5' }}>
                                {contactColumnAddress}
                              </p>
                            </div>
                          ) : (
                            <ul className="list-unstyled footer-links mb-0">
                              {(col.links || []).map((l, i) => (
                                <li key={`${l.href}-${i}`} className="mb-2">
                                  <Link
                                    href={l.href || '#'}
                                    className="text-white-50 text-decoration-none footer-link-item"
                                    style={{ fontSize: '0.93rem' }}
                                  >
                                    {l.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                          {isLast ? <SocialLinks links={socialLinks} /> : null}
                        </div>
                      )
                    })
                  : null}
              </div>
            </div>
 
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
 
const EXACT_FOOTER_COLUMNS: Column[] = [
  {
    title: 'Offerings',
    links: [
      { label: 'Capabilities', href: '/capabilities' },
      { label: 'Technology', href: '/technology' },
      { label: 'Case Studies', href: '/insights' },
    ],
  },
  {
    title: 'Products',
    links: [
      { label: 'Clair-AI', href: '/products/clair-ai' },
      { label: 'Hira', href: '/products/hira' },
      { label: 'InfoX', href: '/products/infox' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Who We Are', href: '/who-we-are' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
]
 
export function buildSiteFooterProps({ footer, siteSettings }: FetchFooterProps): Props {
  const f = (footer ?? null) as Record<string, unknown> | null
  const ss = (siteSettings ?? null) as Record<string, unknown> | null
  const appearance = (f?.appearance as Appearance) || {}
  const logo = ss?.logo as { url?: string } | number | undefined
  const logoUrl = typeof logo === 'object' && logo ? resolveMediaURL(logo) : undefined
  const cmsCols = (Array.isArray(f?.columns) ? f?.columns : []) as Column[]
  return {
    siteName: (ss?.siteName as string) || 'Info Services',
    logoAlt: (ss?.logoAlt as string) || (ss?.siteName as string) || 'Info Services',
    logoUrl,
    columns: EXACT_FOOTER_COLUMNS,
    copyright: fixMojibakeText((f?.copyright as string) || '') || undefined,
    legalLinks: (Array.isArray(f?.legalLinks) ? f?.legalLinks : []) as FooterLink[],
    socialLinks: Array.isArray(f?.socialLinks) ? (f?.socialLinks as Props['socialLinks']) : [],
    appearance,
    contactSection: (f?.contactSection as ContactSection) || {},
    brand: (f?.brand as Brand) || {},
  }
}
 
 