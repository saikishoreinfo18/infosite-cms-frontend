import Link from 'next/link'

import { resolveMediaURL } from '@/lib/mediaUrl'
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

function navHrefFromItems(items: NavItem[], labels: string[], fallback: string) {
  const normalizedLabels = labels.map((label) => label.toLowerCase())
  const match = items.find((item) => {
    const text = String(item?.label || '').trim().toLowerCase()
    return normalizedLabels.some((candidate) => text.includes(candidate))
  })
  const href = String(match?.href || '').trim()
  return toLinkHref(href || fallback)
}

/** Capability groups surfaced in the "What we do" mega menu (left panel). */
const CAPABILITY_COLUMNS: Array<{
  groups: Array<{ title: string; links: Array<{ label: string; href: string }> }>
}> = [
  {
    groups: [
      {
        title: 'AI, Data & Intelligence',
        links: [
          { label: 'AI & ML Engineering', href: '/capability/ai-and-ml-services' },
          { label: 'Data & Analytics Engineering', href: '/capability/data-engineering-analytics' },
          { label: 'Intelligent Operations', href: '/capability/xops' },
        ],
      },
      {
        title: 'Enterprise Business Systems',
        links: [
          { label: 'SAP', href: '/technology/sap' },
          { label: 'ServiceNow', href: '/technology/servicenow' },
          { label: 'Salesforce', href: '/capability/salesforce' },
        ],
      },
      {
        title: 'Strategy & Transformation',
        links: [{ label: 'IT Strategy & Advisory', href: '/capabilities' }],
      },
    ],
  },
  {
    groups: [
      {
        title: 'Cloud & Engineering Platforms',
        links: [
          { label: 'Cloud Native Engineering', href: '/capability/cloud-native' },
          { label: 'Application Modernization', href: '/capability/cloud-migration-services' },
          { label: 'Digital Manufacturing', href: '/capabilities' },
        ],
      },
      {
        title: 'Run, Secure & Scale',
        links: [
          { label: 'Managed Services', href: '/capability/managed-service-providers' },
          { label: 'Cyber Security', href: '/capability/cybersecurity' },
          { label: 'Global Capability Centers', href: '/capability/gcc' },
        ],
      },
    ],
  },
]

/** 3×2 grid of branded IP / accelerator cards (right panel). */
const ACCELERATOR_CARDS: Array<{ label: string; href: string; image?: string }> = [
  { label: 'Clair AI', href: '/ip-clair-ai', image: '/figma-images/menu-logos/clair.png' },
  { label: 'AdContext IQ', href: '/ip-accelerators', image: '/figma-images/menu-logos/adcontext.png' },
  { label: 'INFOX', href: '/ip-accelerators', image: '/figma-images/menu-logos/INFOX.png' },
  { label: 'HIRA', href: '/ip-accelerators', image: '/figma-images/menu-logos/HIRA.png' },
  { label: 'INAAS', href: '/ip-accelerators', image: '/figma-images/menu-logos/INAAS.png' },
  { label: 'Alert IQ', href: '/ip-accelerators', image: '/figma-images/menu-logos/AlertIQ.png' },
]

/** Partner row shown beneath the mega menu top section. */
const PARTNER_CARDS: Array<{ title: string; href: string; image: string; isSvg?: boolean }> = [
  { title: 'AWS Partner', href: '/technology/aws', image: '/figma-images/menu-logos/aws.png' },
  { title: 'Azure Partner', href: '/technology/azure', image: '/figma-images/menu-logos/azure.png' },
  { title: 'Google Cloud Partner', href: '/technology/gcp', image: '/figma-images/menu-logos/gcp.png' },
  { title: 'Databricks Partner', href: '/technology/databricks', image: '/figma-images/menu-logos/databricks.png' },
  { title: 'SAP', href: '/technology/sap', image: '/figma-images/menu-logos/SAP.png' },
  { title: 'ServiceNow', href: '/technology/servicenow', image: '/figma-images/menu-logos/ServiceNow.png' },
  { title: 'Salesforce', href: '/capability/salesforce', image: '/figma-images/menu-logos/Salesforce.png' },
]

function WhatWeDoMegaPanel() {
  return (
    <div
      className="dropdown-menu mega-menu-white w-100 mt-0 border-0"
      aria-labelledby="whatWeDoDropdown"
    >
      <div className="container mega-menu-white__inner py-4 px-3 px-lg-4">
        <div className="row g-4 g-xl-5 mega-menu-white__top">
          <div className="col-lg-7 mega-menu-white__capabilities">
            <h2 className="mega-menu-white__panel-title">Capabilities</h2>
            <hr className="mega-menu-white__rule" />
            <div className="row g-4">
              {CAPABILITY_COLUMNS.map((col, colIdx) => (
                <div className="col-md-6" key={`capcol-${colIdx}`}>
                  {col.groups.map((group, gIdx) => {
                    const isLast =
                      colIdx === CAPABILITY_COLUMNS.length - 1 && gIdx === col.groups.length - 1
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
            <h2 className="mega-menu-white__panel-title">AI Accelerators</h2>
            <hr className="mega-menu-white__rule" />
            <div className="row row-cols-2 row-cols-sm-3 g-3 mega-menu-white__accel-grid">
              {ACCELERATOR_CARDS.map((card) => (
                <div className="col" key={`accel-${card.label}`}>
                  <Link href={toLinkHref(card.href)} className="mega-menu-white__card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image || '/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg'}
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
          <h2 className="mega-menu-white__panel-title">Partnered With</h2>
          <hr className="mega-menu-white__rule" />
          <div className="mega-menu-white__partner-row d-flex flex-wrap align-items-stretch gap-2 gap-sm-3">
            {PARTNER_CARDS.map((p) => (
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

function InsightsDropdown() {
  return (
    <ul
      className="dropdown-menu insights-dropdown-menu border-0 shadow-lg rounded-3 mt-2"
      aria-labelledby="insightsDropdown"
    >
      <li>
        <Link className="dropdown-item py-2" href={toLinkHref('/blogs')}>
          Blogs
        </Link>
      </li>
      <li>
        <Link className="dropdown-item py-2" href={toLinkHref('/whitepapers')}>
          Whitepapers
        </Link>
      </li>
      <li>
        <Link className="dropdown-item py-2" href={toLinkHref('/case-studies')}>
          Case Studies
        </Link>
      </li>
    </ul>
  )
}

function MobileMenuPanel({
  logoSrc,
  logoAlt,
  siteName,
  ctaHref,
  ctaLabel,
  whoWeAreHref,
  whatWeDoHref,
  industriesHref,
  careersHref,
  insightsHref,
}: {
  logoSrc: string
  logoAlt: string
  siteName: string
  ctaHref: string
  ctaLabel: string
  whoWeAreHref: string
  whatWeDoHref: string
  industriesHref: string
  careersHref: string
  insightsHref: string
}) {
  return (
    <div
      className="offcanvas offcanvas-end site-mobile-menu-panel"
      tabIndex={-1}
      id="siteMobileMenuPanel"
      aria-labelledby="siteMobileMenuPanelLabel"
    >
      <div className="offcanvas-header">
        <Link href={toLinkHref('/')} className="site-mobile-menu__brand" aria-label={siteName}>
          <LogoWithFallback src={logoSrc} fallbackSrc="/legacy/images/logos/info-services-logo.png" alt={logoAlt || siteName} className="img-fluid" />
        </Link>
        <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close" />
      </div>
      <div className="offcanvas-body">
        <nav className="site-mobile-menu__nav" aria-label="Mobile menu">
          <Link href={whoWeAreHref} className="site-mobile-menu__link" data-bs-dismiss="offcanvas">
            Who we are
          </Link>

          <details className="site-mobile-menu__group">
            <summary>What we do</summary>
            <div className="site-mobile-menu__group-body">
              {CAPABILITY_COLUMNS.map((column, colIdx) =>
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
                <p className="site-mobile-menu__subhead">AI Accelerators</p>
                <div className="site-mobile-menu__chip-list">
                  {ACCELERATOR_CARDS.map((card) => (
                    <Link key={`mobile-acc-${card.label}`} href={toLinkHref(card.href)} className="site-mobile-menu__chip" data-bs-dismiss="offcanvas">
                      {card.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="site-mobile-menu__subgroup">
                <p className="site-mobile-menu__subhead">Partnered With</p>
                <div className="site-mobile-menu__chip-list">
                  {PARTNER_CARDS.map((partner) => (
                    <Link key={`mobile-partner-${partner.title}`} href={toLinkHref(partner.href)} className="site-mobile-menu__chip" data-bs-dismiss="offcanvas">
                      {partner.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </details>

          <Link href={industriesHref} className="site-mobile-menu__link" data-bs-dismiss="offcanvas">
            Industries
          </Link>
          <Link href={careersHref} className="site-mobile-menu__link" data-bs-dismiss="offcanvas">
            Careers
          </Link>

          <details className="site-mobile-menu__group">
            <summary>Insights</summary>
            <div className="site-mobile-menu__group-body">
              <Link href={toLinkHref('/blogs')} className="site-mobile-menu__sublink" data-bs-dismiss="offcanvas">
                Blogs
              </Link>
              <Link href={toLinkHref('/whitepapers')} className="site-mobile-menu__sublink" data-bs-dismiss="offcanvas">
                Whitepapers
              </Link>
              <Link href={toLinkHref('/case-studies')} className="site-mobile-menu__sublink" data-bs-dismiss="offcanvas">
                Case Studies
              </Link>
            </div>
          </details>
        </nav>

        <div className="site-mobile-menu__cta-wrap">
          <Link href={ctaHref} className="v5-btn-outline text-decoration-none motion-cta-button site-mobile-menu__cta" data-gsap="scaleIn" data-gsap-hover="lift" data-bs-dismiss="offcanvas">
            {ctaLabel}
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
}: Props) {
  const fallbackLogoUrl = '/legacy/images/logos/info-services-logo.png'
  const navBg = navAppearance?.navbarBackground || theme?.navbarBackground || '#05070d'
  const linkColor = navAppearance?.navbarLink || theme?.navbarLink || '#ffffff'
  const ctaLabel = cta.label || 'Contact Us'
  const ctaHref = toLinkHref(cta.href || '/contact')
  const primaryLogoUrl = logoUrl || fallbackLogoUrl
  const whoWeAreHref = navHrefFromItems(items, ['who we are', 'about'], '/about-us')
  const whatWeDoHref = navHrefFromItems(items, ['what we do', 'capabilities', 'services'], '/capabilities')
  const industriesHref = navHrefFromItems(items, ['industries'], '/industries')
  const careersHref = navHrefFromItems(items, ['careers'], '/careers')
  const insightsHref = navHrefFromItems(items, ['insights', 'blogs'], '/blogs')

  return (
    <nav className="navbar navbar-expand-lg site-mega-navbar" id="navbar" style={{ backgroundColor: navBg }}>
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
              <li className="nav-item">
                <Link className="nav-link px-3" href={whoWeAreHref} style={{ color: linkColor, fontSize: '1rem' }}>
                  Who we are
                </Link>
              </li>

              {/* What we do — white mega menu (reference: legacy includes/header.php) */}
              <li className="nav-item dropdown position-static">
                <a
                  className="nav-link dropdown-toggle px-3"
                  href={toAnchorHref(whatWeDoHref)}
                  id="whatWeDoDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  style={{ color: linkColor, fontSize: '1rem' }}
                >
                  What we do
                </a>
                <WhatWeDoMegaPanel />
              </li>

              <li className="nav-item">
                <Link className="nav-link px-3" href={industriesHref} style={{ color: linkColor, fontSize: '1rem' }}>
                  Industries
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link px-3" href={careersHref} style={{ color: linkColor, fontSize: '1rem' }}>
                  Careers
                </Link>
              </li>

              {/* Insights — compact dark dropdown */}
              <li className="nav-item dropdown px-2">
                <a
                  className="nav-link dropdown-toggle px-3"
                  href={toAnchorHref(insightsHref)}
                  id="insightsDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  style={{ color: linkColor, fontSize: '1rem' }}
                >
                  Insights
                </a>
                <InsightsDropdown />
              </li>

              <li className="nav-item ms-lg-3 mt-3 mt-lg-0 d-flex align-items-center">
                <Link
                  href={ctaHref}
                  className="v5-btn-outline text-decoration-none motion-cta-button"
                  data-gsap="scaleIn"
                  data-gsap-hover="lift"
                >
                  {ctaLabel}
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
        whoWeAreHref={whoWeAreHref}
        whatWeDoHref={whatWeDoHref}
        industriesHref={industriesHref}
        careersHref={careersHref}
        insightsHref={insightsHref}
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

  return {
    siteName: (ss?.siteName as string) || 'Info Services',
    logoAlt: (ss?.logoAlt as string) || (ss?.siteName as string) || 'Site',
    logoUrl: logoUrl || undefined,
    theme,
    navAppearance,
    items,
    cta: { label: headerCTA.label, href: headerCTA.href },
  }
}
