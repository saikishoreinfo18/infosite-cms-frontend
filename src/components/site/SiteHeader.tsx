import Link from 'next/link'

import { resolveMediaURL } from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'
import { resolveMegaMenu, type MegaMenuData, type ResolvedMegaMenu } from '@/lib/megaMenuDefaults'
import { resolveNavigationLinks } from '@/lib/resolveNavigationLinks'
import { LogoWithFallback } from '@/components/site/LogoWithFallback'

type NavItem = { label?: string | null; href?: string | null }
type NavAppearance = { navbarBackground?: string | null; navbarLink?: string | null }
type Theme = {
  primary?: string | null
  navbarBackground?: string | null
  navbarLink?: string | null
}

type Props = {
  siteName: string
  logoAlt: string
  logoUrl?: string
  theme?: Theme | null
  navAppearance?: NavAppearance | null
  items: NavItem[]
  cta: { label?: string | null; href?: string | null }
  megaMenu: ResolvedMegaMenu
  navLinks: ReturnType<typeof resolveNavigationLinks>
}

const BASE_PATH = (process.env.NEXT_BASE_PATH || '').trim()

function toLinkHref(href: string): string {
  const value = href.trim()
  if (!value) return value
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  if (value.startsWith('#') || value.startsWith('mailto:') || value.startsWith('tel:')) return value
  if (!value.startsWith('/')) return value
  if (!BASE_PATH || BASE_PATH === '/') return value
  if (value === BASE_PATH) return '/'
  if (value.startsWith(`${BASE_PATH}/`)) return value.slice(BASE_PATH.length) || '/'
  return value
}

function toAnchorHref(href: string): string {
  const value = toLinkHref(href)
  if (!value.startsWith('/')) return value
  if (!BASE_PATH || BASE_PATH === '/') return value
  return `${BASE_PATH}${value}`
}

function WhatWeDoMegaPanel({ megaMenu }: { megaMenu: ResolvedMegaMenu }) {
  const { capabilityColumns, accelerators, partners, capabilitiesTitle, acceleratorsTitle, partnersTitle } = megaMenu

  return (
    <div
      className="dropdown-menu mega-menu-white w-100 mt-0 border-0"
      aria-labelledby="whatWeDoDropdown"
    >
      <div className="container mega-menu-white__inner py-4 px-3 px-lg-4">
        <div className="row g-4 g-xl-5 mega-menu-white__top">
          <div className="col-lg-7 mega-menu-white__capabilities">
            <h2 className="mega-menu-white__panel-title">{capabilitiesTitle}</h2>
            <hr className="mega-menu-white__rule" />
            <div className="row g-4">
              {capabilityColumns.map((col, colIdx) => (
                <div className="col-md-6" key={`capcol-${colIdx}`}>
                  {col.groups.map((group, gIdx) => {
                    const isLast =
                      colIdx === capabilityColumns.length - 1 && gIdx === col.groups.length - 1
                    const isLastInCol = gIdx === col.groups.length - 1
                    return (
                      <div
                        key={`capgroup-${colIdx}-${gIdx}`}
                        className={`mega-menu-white__group${isLast || isLastInCol ? ' mb-0' : ''}`}
                      >
                        <h3 className="mega-menu-white__subhead">{group.title}</h3>
                        <ul className="mega-menu-white__bullet-list">
                          {group.links.map((link, lIdx) => (
                            <li key={`caplink-${colIdx}-${gIdx}-${lIdx}`}>
                              <Link href={toLinkHref(link.href)}>{link.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-5 mega-menu-white__accelerators">
            <h2 className="mega-menu-white__panel-title">{acceleratorsTitle}</h2>
            <hr className="mega-menu-white__rule" />
            <div className="row row-cols-2 row-cols-sm-3 g-3 mega-menu-white__accel-grid">
              {accelerators.map((card) => (
                <div className="col" key={`accel-${card.label}`}>
                  <Link href={toLinkHref(card.href)} className="mega-menu-white__card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        card.image ||
                        resolvePublicAssetUrl('/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg')
                      }
                      width={200}
                      height={120}
                      className="mega-menu-white__card-img"
                      alt={card.label}
                    />
                    <span className="mega-menu-white__card-label visually-hidden">{card.label}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        <hr className="mega-menu-white__rule mega-menu-white__rule--section my-4 my-lg-5" />
        <div className="mega-menu-white__partners">
          <h2 className="mega-menu-white__panel-title">{partnersTitle}</h2>
          <hr className="mega-menu-white__rule" />
          <div className="mega-menu-white__partner-row d-flex flex-wrap align-items-stretch gap-2 gap-sm-3">
            {partners.map((p) => (
              <Link
                key={p.title}
                href={toLinkHref(p.href)}
                className="mega-menu-white__partner-card"
                title={p.title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  width={160}
                  height={48}
                  className={`mega-menu-white__partner-img${p.isSvg ? ' mega-menu-white__partner-img--svg' : ''}`}
                  alt={p.title}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function InsightsDropdown({
  links,
}: {
  links: Array<{ label: string; href: string }>
}) {
  return (
    <ul
      className="dropdown-menu insights-dropdown-menu border-0 shadow-lg rounded-3 mt-2"
      aria-labelledby="insightsDropdown"
    >
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <Link className="dropdown-item py-2" href={toLinkHref(link.href)}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function MobileMenuPanel({
  logoSrc,
  logoAlt,
  siteName,
  ctaHref,
  ctaLabel,
  navLinks,
  showWhatWeDo,
  megaMenu,
}: {
  logoSrc: string
  logoAlt: string
  siteName: string
  ctaHref: string
  ctaLabel: string
  navLinks: ReturnType<typeof resolveNavigationLinks>
  showWhatWeDo: boolean
  megaMenu: ResolvedMegaMenu
}) {
  const { capabilityColumns, accelerators, partners, acceleratorsTitle, partnersTitle } = megaMenu

  return (
    <div
      className="offcanvas offcanvas-end site-mobile-menu-panel"
      tabIndex={-1}
      id="siteMobileMenuPanel"
      aria-labelledby="siteMobileMenuPanelLabel"
    >
      <div className="offcanvas-header">
        <Link href={toLinkHref('/')} className="site-mobile-menu__brand" aria-label={siteName}>
          <LogoWithFallback
            src={logoSrc}
            fallbackSrc={resolvePublicAssetUrl('/legacy/images/logos/info-services-logo.png')}
            alt={logoAlt || siteName}
            className="img-fluid"
          />
        </Link>
        <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close" />
      </div>
      <div className="offcanvas-body">
        <nav className="site-mobile-menu__nav" aria-label="Mobile menu">
          {navLinks.whoWeAre ? (
            <Link href={toLinkHref(navLinks.whoWeAre.href)} className="site-mobile-menu__link" data-bs-dismiss="offcanvas">
              {navLinks.whoWeAre.label}
            </Link>
          ) : null}

          {showWhatWeDo ? (
          <details className="site-mobile-menu__group">
            <summary>{navLinks.whatWeDo?.label || 'What we do'}</summary>
            <div className="site-mobile-menu__group-body">
              {capabilityColumns.map((column, colIdx) =>
                column.groups.map((group, groupIdx) => (
                  <div key={`mobile-cap-${colIdx}-${groupIdx}`} className="site-mobile-menu__subgroup">
                    <p className="site-mobile-menu__subhead">{group.title}</p>
                    <div className="site-mobile-menu__subitems">
                      {group.links.map((link, linkIdx) => (
                        <Link key={`mobile-cap-link-${colIdx}-${groupIdx}-${linkIdx}`} href={toLinkHref(link.href)} className="site-mobile-menu__sublink" data-bs-dismiss="offcanvas">
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )),
              )}

              <div className="site-mobile-menu__subgroup">
                <p className="site-mobile-menu__subhead">{acceleratorsTitle}</p>
                <div className="site-mobile-menu__chip-list">
                  {accelerators.map((card) => (
                    <Link key={`mobile-acc-${card.label}`} href={toLinkHref(card.href)} className="site-mobile-menu__chip" data-bs-dismiss="offcanvas">
                      {card.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="site-mobile-menu__subgroup">
                <p className="site-mobile-menu__subhead">{partnersTitle}</p>
                <div className="site-mobile-menu__chip-list">
                  {partners.map((partner) => (
                    <Link key={`mobile-partner-${partner.title}`} href={toLinkHref(partner.href)} className="site-mobile-menu__chip" data-bs-dismiss="offcanvas">
                      {partner.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </details>
          ) : null}

          {navLinks.industries ? (
            <Link href={toLinkHref(navLinks.industries.href)} className="site-mobile-menu__link" data-bs-dismiss="offcanvas">
              {navLinks.industries.label}
            </Link>
          ) : null}
          {navLinks.careers ? (
            <Link href={toLinkHref(navLinks.careers.href)} className="site-mobile-menu__link" data-bs-dismiss="offcanvas">
              {navLinks.careers.label}
            </Link>
          ) : null}

          {navLinks.insights && navLinks.insightsSubmenu.length > 0 ? (
            <details className="site-mobile-menu__group">
              <summary>{navLinks.insights.label}</summary>
              <div className="site-mobile-menu__group-body">
                {navLinks.insightsSubmenu.map((link) => (
                  <Link
                    key={`${link.href}-${link.label}`}
                    href={toLinkHref(link.href)}
                    className="site-mobile-menu__sublink"
                    data-bs-dismiss="offcanvas"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </details>
          ) : null}
        </nav>

          <div className="site-mobile-menu__cta-wrap">
            <Link href={ctaHref} className="v5-btn-outline text-decoration-none motion-cta-button site-mobile-menu__cta" data-gsap="scaleIn" data-gsap-hover="lift" data-bs-dismiss="offcanvas">
              <span className="v5-btn-label-old">{ctaLabel}</span><span className="v5-btn-label-fill">{ctaLabel}</span>
            </Link>
          </div>
      </div>
    </div>
  )
}

export function SiteHeader({
  siteName,
  logoAlt,
  logoUrl,
  theme,
  navAppearance,
  items,
  cta,
  megaMenu,
  navLinks,
}: Props) {
  const fallbackLogoUrl = resolvePublicAssetUrl('/legacy/images/logos/info-services-logo.png')
  const navBg = navAppearance?.navbarBackground || theme?.navbarBackground || '#05070d'
  const linkColor = navAppearance?.navbarLink || theme?.navbarLink || '#ffffff'
  const ctaLabel = 'Schedule a Discovery call'
  const ctaHref = toLinkHref(cta.href || '/contact')
  const primaryLogoUrl = logoUrl || fallbackLogoUrl
  const showWhatWeDo = Boolean(navLinks.whatWeDo || megaMenu.capabilityColumns.length)

  return (
    <nav className="navbar navbar-expand-lg site-mega-navbar" id="navbar" style={{ backgroundColor: navBg }}>
        <style>{`
                    #navbar.site-mega-navbar .v5-btn-outline { position: relative; overflow: hidden; }
          #navbar.site-mega-navbar .v5-btn-outline .v5-btn-label-old {
            display: inline-block !important;
            background-image: none !important;
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff !important;
            transition: transform 0.32s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.32s ease !important;
          }
          #navbar.site-mega-navbar .v5-btn-outline .v5-btn-label-fill {
            display: flex !important;
            position: absolute !important;
            inset: 0 !important;
            align-items: center !important;
            justify-content: center !important;
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff !important;
            transform: translate3d(0, 100%, 0) !important;
            transition: transform 0.32s cubic-bezier(0.22, 0.61, 0.36, 1) !important;
            opacity: 1 !important;
          }
          #navbar.site-mega-navbar .v5-btn-outline:hover .v5-btn-label-old {
            transform: translate3d(0, -100%, 0) !important;
            opacity: 0 !important;
          }
          #navbar.site-mega-navbar .v5-btn-outline:hover .v5-btn-label-fill {
            transform: translate3d(0, 0, 0) !important;
          }
        `}</style>
      <div className="container">
        <div className="navbar-left d-flex align-items-center">
          <Link className="navbar-brand logo" href={toLinkHref('/')}>
            {primaryLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <LogoWithFallback className="img-fluid" src={primaryLogoUrl} fallbackSrc={fallbackLogoUrl} alt={logoAlt || siteName} />
            ) : (
              <span className="text-white fw-semibold">{siteName}</span>
            )}
          </Link>
        </div>

        <div className="navbar-right">
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#siteMobileMenuPanel"
            aria-controls="siteMobileMenuPanel"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse d-none d-lg-block" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              {navLinks.whoWeAre ? (
                <li className="nav-item">
                  <Link
                    className="nav-link px-3"
                    href={toLinkHref(navLinks.whoWeAre.href)}
                    style={{ color: linkColor, fontSize: '1rem' }}
                  >
                    {navLinks.whoWeAre.label}
                  </Link>
                </li>
              ) : null}

              {showWhatWeDo ? (
                <li className="nav-item dropdown position-static">
                  <a
                    className="nav-link dropdown-toggle px-3"
                    href={toAnchorHref(navLinks.whatWeDo?.href || '/capabilities')}
                    id="whatWeDoDropdown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    style={{ color: linkColor, fontSize: '1rem' }}
                  >
                    {navLinks.whatWeDo?.label || 'What we do'}
                  </a>
                  <WhatWeDoMegaPanel megaMenu={megaMenu} />
                </li>
              ) : null}

              {navLinks.industries ? (
                <li className="nav-item">
                  <Link
                    className="nav-link px-3"
                    href={toLinkHref(navLinks.industries.href)}
                    style={{ color: linkColor, fontSize: '1rem' }}
                  >
                    {navLinks.industries.label}
                  </Link>
                </li>
              ) : null}

              {navLinks.careers ? (
                <li className="nav-item">
                  <Link
                    className="nav-link px-3"
                    href={toLinkHref(navLinks.careers.href)}
                    style={{ color: linkColor, fontSize: '1rem' }}
                  >
                    {navLinks.careers.label}
                  </Link>
                </li>
              ) : null}

              {navLinks.insights && navLinks.insightsSubmenu.length > 0 ? (
                <li className="nav-item dropdown px-2">
                  <a
                    className="nav-link dropdown-toggle px-3"
                    href={toAnchorHref(navLinks.insights.href)}
                    id="insightsDropdown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    style={{ color: linkColor, fontSize: '1rem' }}
                  >
                    {navLinks.insights.label}
                  </a>
                  <InsightsDropdown links={navLinks.insightsSubmenu} />
                </li>
              ) : null}

                <li className="nav-item ms-lg-3 mt-3 mt-lg-0 d-flex align-items-center">
                  <style>{`
                    a[data-nav-cta] {
                      display: inline-flex;
                      align-items: center;
                      justify-content: center;
                      position: relative;
                      overflow: hidden;
                      padding: 0.6rem 1.4rem;
                      border-radius: 999px;
                      border: 1.5px solid transparent;
                      background-image: linear-gradient(#05070d, #05070d), linear-gradient(90deg, #e040fb, #00e5ff);
                      background-origin: border-box;
                      background-clip: padding-box, border-box;
                      text-decoration: none;
                      font-size: 0.9rem;
                      font-weight: 500;
                      cursor: pointer;
                      white-space: nowrap;
                    }
                    a[data-nav-cta] .cta-spacer {
                      visibility: hidden;
                      display: block;
                    }
                    a[data-nav-cta] .cta-text-old {
                      position: absolute;
                      inset: -2px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      color: #ffffff;
                      will-change: transform;
                      transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    a[data-nav-cta] .cta-text-new {
                      position: absolute;
                      inset: -2px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      color: #ffffff;
                      background: linear-gradient(90deg, #e040fb, #00e5ff);
                      transform: translateY(100%);
                      will-change: transform;
                      transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                      border-radius: 999px;
                    }
                    a[data-nav-cta]:hover .cta-text-old {
                      transform: translateY(-100%);
                    }
                    a[data-nav-cta]:hover .cta-text-new {
                      transform: translateY(0%);
                    }
                  `}</style>
                  <Link
                    href={ctaHref}
                    data-nav-cta=""
                  >
                    <span className="cta-spacer" aria-hidden="true">{ctaLabel}</span>
                    <span className="cta-text-old">{ctaLabel}</span>
                    <span className="cta-text-new" aria-hidden="true">{ctaLabel}</span>
                  </Link>
                </li>
            </ul>
          </div>
        </div>
      </div>
      <MobileMenuPanel
        logoSrc={primaryLogoUrl}
        logoAlt={logoAlt || siteName}
        siteName={siteName}
        ctaHref={ctaHref}
        ctaLabel={ctaLabel}
        navLinks={navLinks}
        showWhatWeDo={showWhatWeDo}
        megaMenu={megaMenu}
      />
    </nav>
  )
}

type FetchHeaderProps = {
  siteSettings?: unknown
  navigation?: unknown
}

export function buildSiteHeaderProps({ siteSettings, navigation }: FetchHeaderProps): Props {
  const ss = (siteSettings ?? null) as Record<string, unknown> | null
  const nav = (navigation ?? null) as Record<string, unknown> | null
  const theme = (ss?.theme as Theme) || {}
  const navAppearance = (nav?.appearance as NavAppearance) || {}
  const logo = ss?.logo as { url?: string } | number | undefined
  const logoUrl = typeof logo === 'object' && logo ? resolveMediaURL(logo) : undefined

  const items = (Array.isArray(nav?.items) ? nav?.items : []) as NavItem[]
  const headerCTA = (nav?.headerCTA as { label?: string; href?: string }) || {}
  const megaMenu = resolveMegaMenu((nav?.megaMenu as MegaMenuData | null | undefined) || null)
  const navLinks = resolveNavigationLinks(items)

  return {
    siteName: (ss?.siteName as string) || 'Info Services',
    logoAlt: (ss?.logoAlt as string) || (ss?.siteName as string) || 'Site',
    logoUrl: logoUrl || undefined,
    theme,
    navAppearance,
    items,
    cta: { label: headerCTA.label, href: headerCTA.href },
    megaMenu,
    navLinks,
  }
}

