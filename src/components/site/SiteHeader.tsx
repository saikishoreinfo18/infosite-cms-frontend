import Link from 'next/link'

import { resolveMediaURL } from '@/lib/mediaUrl'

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
          { label: 'Data & Analytics Engineering', href: '/services' },
          { label: 'Intelligent Operations', href: '/services' },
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
        links: [{ label: 'IT Strategy & Advisory', href: '/services' }],
      },
    ],
  },
  {
    groups: [
      {
        title: 'Cloud & Engineering Platforms',
        links: [
          { label: 'Cloud Native Engineering', href: '/services' },
          { label: 'Application Modernization', href: '/services' },
          { label: 'Digital Manufacturing', href: '/services' },
        ],
      },
      {
        title: 'Run, Secure & Scale',
        links: [
          { label: 'Managed Services', href: '/services' },
          { label: 'Cyber Security', href: '/services' },
          { label: 'Global Capability Centers', href: '/services' },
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
  { title: 'Salesforce', href: '/technology/salesforce', image: '/figma-images/menu-logos/Salesforce.png' },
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
                              <Link href={link.href}>{link.label}</Link>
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
                  <Link href={card.href} className="mega-menu-white__card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image || '/legacy/images/placeholders/mega-card-placeholder.svg'}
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
                href={p.href}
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
        <Link className="dropdown-item py-2" href="/blogs">
          Blogs
        </Link>
      </li>
      <li>
        <Link className="dropdown-item py-2" href="/whitepapers">
          Whitepapers
        </Link>
      </li>
      <li>
        <Link className="dropdown-item py-2" href="/case-studies">
          Case Studies
        </Link>
      </li>
    </ul>
  )
}

export function SiteHeader({
  siteName,
  logoAlt,
  logoUrl,
  theme,
  navAppearance,
  cta,
}: Props) {
  const navBg = navAppearance?.navbarBackground || theme?.navbarBackground || '#05070d'
  const linkColor = navAppearance?.navbarLink || theme?.navbarLink || '#ffffff'
  const ctaLabel = cta.label || 'Contact Us'
  const ctaHref = cta.href || '/contact'

  return (
    <nav className="navbar navbar-expand-lg site-mega-navbar" id="navbar" style={{ backgroundColor: navBg }}>
      <div className="container">
        <div className="navbar-left d-flex align-items-center">
          <Link className="navbar-brand logo" href="/">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="img-fluid"
                src={logoUrl}
                alt={logoAlt || siteName}
                style={{ maxHeight: 40 }}
              />
            ) : (
              <span className="text-white fw-semibold">{siteName}</span>
            )}
          </Link>
        </div>

        <div className="navbar-right">
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <Link className="nav-link px-3" href="/about-us" style={{ color: linkColor, fontSize: '1rem' }}>
                  Who we are
                </Link>
              </li>

              {/* What we do — white mega menu (reference: legacy includes/header.php) */}
              <li className="nav-item dropdown position-static">
                <a
                  className="nav-link dropdown-toggle px-3"
                  href="#"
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
                <Link className="nav-link px-3" href="/industries" style={{ color: linkColor, fontSize: '1rem' }}>
                  Industries
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link px-3" href="/careers" style={{ color: linkColor, fontSize: '1rem' }}>
                  Careers
                </Link>
              </li>

              {/* Insights — compact dark dropdown */}
              <li className="nav-item dropdown px-2">
                <a
                  className="nav-link dropdown-toggle px-3"
                  href="#"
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
