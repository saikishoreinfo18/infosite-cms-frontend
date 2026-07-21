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
  if (key === 'chennai') return '/in/chennai'
  if (key === 'hyderabad') return '/in/hyderabad'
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
                {locationsTitle}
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
                        <p className="mb-0 footer-contact-address">{contactColumnAddress}</p>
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
    copyright: fixMojibakeText((f?.copyright as string) || '') || undefined,
    legalLinks: (Array.isArray(f?.legalLinks) ? f?.legalLinks : []) as FooterLink[],
    socialLinks: Array.isArray(f?.socialLinks) ? (f?.socialLinks as Props['socialLinks']) : [],
    appearance,
    contactSection: (f?.contactSection as ContactSection) || {},
    brand: (f?.brand as Brand) || {},
  }
}
