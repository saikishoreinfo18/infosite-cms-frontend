import {
  CONTACT_OFFICES,
  FOOTER_HQ_ADDRESS_LINE,
  GLOBAL_LOCATIONS_LINE,
  HQ_EMAIL,
  HQ_PHONE,
  HQ_ADDRESS,
  defaultGlobalHubEntries,
} from '@/lib/contactLocations'
import { CLAIR_AI_EXTERNAL_URL, CONTACT_HERO_CTA_LABEL } from '@/seed/excelAuditConfig'
import { getPrivacyPolicyBodyHtml } from '@/seed/marketingReferenceContent'
import {
  buildCapabilityPortfolioBlockFromPages,
  defaultCapabilitiesLayoutBlocks,
  ensureCapabilitiesPortfolioBlock,
  layoutHasCapabilityPortfolioBlock,
  migrateLayoutToCapabilityPortfolioBlock,
} from '@/lib/capabilitiesPageLayout'

import { getPayloadClient } from './legacyMigrationUtils'

type PayloadClient = Awaited<ReturnType<typeof getPayloadClient>>

function pageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  ctas,
}: {
  eyebrow: string
  title: string
  subtitle: string
  breadcrumbs: Array<{ label: string; href?: string }>
  ctas?: Array<{ label: string; href: string; variant: string }>
}) {
  return {
    blockType: 'hero',
    overlay: 'v5',
    eyebrow,
    title,
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle,
    backgroundType: 'image',
    backgroundImageUrl: '/generic-banner.jpg',
    breadcrumbs,
    ctas,
  }
}

function htmlBlock(label: string, html: string, fullBleed = true) {
  return { blockType: 'htmlEmbed', label, blockName: label, html, fullBleed }
}

async function upsertPage(payload: PayloadClient, slug: string, data: Record<string, unknown>) {
  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } } as never,
    limit: 1,
    depth: 0,
  })

  if (found.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: found.docs[0].id as never,
      data: { ...data, slug } as never,
    })
    return
  }

  await payload.create({
    collection: 'pages',
    data: { ...data, slug } as never,
  })
}

function industriesHtml() {
  const industries = [
    [
      'media',
      'Media & Entertainment',
      'AI-driven content operations, campaign intelligence, personalization, and digital platform scale.',
      'bi-play-btn-fill',
      '/legacy/images/services-industries/industries/Media-and-Ent.jpg',
      'Typical portfolio impact',
      '22–35%',
      'run-rate cost savings in year one',
      [
        ['31%', 'ad ops cost savings'],
        ['2.4x', 'content throughput'],
        ['38%', 'faster release cycles'],
        ['26%', 'higher viewer retention'],
      ],
    ],
    [
      'manufacturing',
      'Manufacturing',
      'Connected factories, predictive quality, supply chain visibility, and modernized ERP workflows.',
      'bi-gear-fill',
      '/legacy/images/services-industries/industries/Manufacturing.jpg',
      'Plant & asset programs',
      '18–27%',
      'OPEX reduction vs baseline',
      [
        ['27%', 'downtime reduction'],
        ['18%', 'OEE uplift'],
        ['22%', 'maintenance cost savings'],
        ['34%', 'faster defect detection'],
      ],
    ],
    [
      'healthcare',
      'Healthcare',
      'Secure data platforms, clinical workflow automation, interoperability, and compliant AI adoption.',
      'bi-heart-pulse',
      '/legacy/images/services-industries/industries/Healthcare.jpg',
      'Care delivery economics',
      '15–22%',
      'admin + workflow cost takeout',
      [
        ['19%', 'care delivery cost savings'],
        ['32%', 'faster case resolution'],
        ['99.95%', 'platform availability'],
        ['28%', 'lower admin effort'],
      ],
    ],
    [
      'automotive',
      'Automotive',
      'Software-defined vehicle programs, connected operations, cloud migration, and analytics modernization.',
      'bi-car-front-fill',
      '/legacy/images/services-industries/industries/Automotive.jpg',
      'Engineering & quality',
      '20–30%',
      'cycle-time + warranty savings',
      [
        ['24%', 'engineering cost savings'],
        ['41%', 'faster diagnostics'],
        ['30%', 'release acceleration'],
        ['21%', 'warranty claim reduction'],
      ],
    ],
    [
      'retail',
      'Retail & Supply Chain',
      'Unified customer data, intelligent inventory, fulfillment optimization, and omnichannel experiences.',
      'bi-truck',
      '/legacy/images/services-industries/industries/Supply-Chain.jpg',
      'Supply chain & CX',
      '14–25%',
      'inventory + logistics savings',
      [
        ['22%', 'inventory cost reduction'],
        ['17%', 'basket value uplift'],
        ['29%', 'faster fulfillment'],
        ['14%', 'logistics cost savings'],
      ],
    ],
    [
      'fintech',
      'Fintech & Financial Services',
      'Risk-aware automation, cloud-native platforms, data governance, and customer intelligence.',
      'bi-bank',
      '/legacy/images/services-industries/industries/Fintech.jpg',
      'Risk & operations',
      '16–24%',
      'fraud + compliance cost savings',
      [
        ['35%', 'onboarding time reduction'],
        ['46%', 'fraud detection lift'],
        ['18%', 'operations cost savings'],
        ['27%', 'faster compliance reporting'],
      ],
    ],
  ]

  const cards = industries
    .map(
      ([id, title, body, icon, image, badgeLabel, badgeValue, badgeHint, stats], idx) => `
        <article id="industry-${id}" class="v5-glass-card industry-landing-card glass-panel-card h-100 p-4 d-flex flex-column" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.05, 0.3)}" data-gsap-hover="lift">
          <div class="mb-3 rounded-4 overflow-hidden border border-white border-opacity-10">
            <img src="${image}" alt="${title}" class="w-100 industry-card-thumb" loading="lazy" />
          </div>
          <div class="d-flex gap-3 align-items-start industry-card-head">
            <div class="sd-industry-icon-box industry-card-icon flex-shrink-0" data-gsap="scaleIn" data-gsap-delay="0.05"><i class="bi ${icon}" aria-hidden="true"></i></div>
            <div class="min-w-0 flex-grow-1 industry-card-copy">
              <h3 class="text-white h5 fw-bold industry-card-title mb-0 lh-sm" data-gsap="textReveal" data-gsap-delay="0.1">${title}</h3>
              <div class="industry-impact-block" data-gsap="fadeIn" data-gsap-delay="0.12">
                <p class="industry-impact-kicker mb-0">
                  <span class="industry-impact-kicker__value">${badgeValue}</span><span class="industry-impact-kicker__mid"> · ${badgeLabel}</span>
                </p>
                <p class="industry-impact-kicker__hint mb-0">${badgeHint}</p>
              </div>
            </div>
          </div>
          <p class="text-white-50 small industry-card-body mb-3" data-gsap="fadeIn" data-gsap-delay="0.16">${body}</p>
          <div class="row g-2 mt-auto industry-metric-grid" data-gsap="fadeIn" data-gsap-delay="0.22">
            ${(stats as Array<[string, string]>)
              .map(
                ([value, label]) => `
                <div class="col-6">
                  <div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100">
                    <strong>${value}</strong>
                    <em>${label}</em>
                  </div>
                </div>`,
              )
              .join('')}
          </div>
        </article>`,
    )
    .join('')

  return `
<section class="py-5" style="background: var(--bg-dark, #05070d);">
  <div class="container py-5">
    <div class="row align-items-end mb-5">
      <div class="col-lg-8">
        <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Industry Blueprints</span>
        <h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">Solutions shaped around sector-specific outcomes</h2>
      </div>
      <div class="col-lg-4 text-lg-end mt-4 mt-lg-0">
        <a href="/case-studies" class="v5-btn-outline motion-cta-button text-decoration-none" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">View Proof Points</a>
      </div>
    </div>
    <div class="row g-4">${cards
      .split('</article>')
      .filter(Boolean)
      .map((card) => `<div class="col-lg-4 col-md-6 d-flex">${card}</article></div>`)
      .join('')}</div>
  </div>
</section>`
}

function contactHtml() {
  const locations = CONTACT_OFFICES

  const locationCards = locations
    .map(
      (loc, idx) => `
      <div class="col-md-6 d-flex">
        <article class="contact-location-card contact-location-card--compact v5-glass-card theme-v2-card p-3 h-100 w-100" data-gsap="cardReveal" data-gsap-delay="${Math.min(0.06 + idx * 0.04, 0.28)}" data-gsap-hover="lift">
          <span class="sd-eyebrow mb-1 d-block" style="font-size: 0.65rem; letter-spacing: 0.08em;">${loc.region}</span>
          <h4 class="text-white fw-bold mb-1 fs-6"><a href="${loc.href}" class="text-white text-decoration-none">${loc.city}</a></h4>
          <p class="text-white-50 small mb-2 contact-loc-address" style="line-height: 1.35;">${loc.address}</p>
          <div class="d-flex flex-column gap-1">
            <a href="tel:${loc.phone.replace(/\s+/g, '')}" class="text-decoration-none contact-meta-link small"><i class="bi bi-telephone-fill me-1" style="font-size:0.85em;"></i>${loc.phone}</a>
            <a href="mailto:${loc.email}" class="text-decoration-none contact-meta-link small"><i class="bi bi-envelope-fill me-1" style="font-size:0.85em;"></i>${loc.email}</a>
          </div>
        </article>
      </div>`,
    )
    .join('')

  const getInTouchForm = `
    <div class="p-4 rounded-4 contact-inline-form-panel contact-inline-form-root h-100" id="contact-page-form" style="background: rgba(11, 16, 38, 0.72); border: 1px solid rgba(255,255,255,0.14); box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.04); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);">
      <span class="badge rounded-pill v5-badge-outline contact-inline-form-badge mb-3 d-inline-block">GET IN TOUCH</span>
      <h3 class="text-white fw-bold mb-3 fs-4">Start a conversation</h3>
      <p class="text-white-50 small mb-4">Share a few details and our team will follow up.</p>
      <form data-marketing-form="contact" novalidate>
        <div class="row text-start contact-inline-form-grid g-3">
          <div class="col-12">
            <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-name">Full Name</label>
            <input id="contact-inline-name" name="name" type="text" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Full Name" required />
          </div>
          <div class="col-12">
            <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-email">Work Email</label>
            <input id="contact-inline-email" name="email" type="email" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Work Email" required />
          </div>
          <div class="col-12">
            <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-phone-number">Phone Number</label>
            <input id="contact-inline-phone-number" name="phoneNumber" type="tel" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Phone Number" required inputmode="tel" autocomplete="tel" />
          </div>
          <div class="col-12">
            <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-message">Message</label>
            <textarea id="contact-inline-message" name="message" class="form-control text-white py-3 rounded-3 contact-inline-input" rows="4" placeholder="Tell Us a Little About What You Need" style="resize: none;"></textarea>
          </div>
          <div class="col-12">
            <button type="submit" class="v5-btn-outline text-decoration-none w-100 contact-send-button contact-inline-submit" style="justify-content: center;">Send Message</button>
          </div>
        </div>
      </form>
    </div>`

  const channels = [
    ['Project Inquiries', 'Discuss cloud, AI, data, application modernization, or managed services programs.', 'bi-chat-dots-fill'],
    ['Partnerships', 'Explore alliance, platform, and delivery partnerships with our leadership team.', 'bi-diagram-3-fill'],
    ['Careers', 'Connect with our talent team about open roles and future opportunities.', 'bi-person-workspace'],
  ]

  const metrics = [
    ['7', 'Global hubs'],
    ['24x5', 'Delivery cadence'],
    ['<24h', 'Response window'],
  ]

  return `
<section class="py-5 contact-locations-band" style="background: var(--bg-dark, #05070d);">
  <div class="container py-4">
    <span class="sd-eyebrow mb-3" data-gsap="fadeIn">Global Locations</span>
    <h2 class="sd-section-title mb-3 contact-title-full" data-gsap="textReveal">Connect with our teams across key delivery hubs</h2>
    <div class="contact-metric-row" data-gsap="fadeIn" data-gsap-delay="0.12">
      ${metrics.map(([value, label]) => `<span class="contact-metric-chip"><strong>${value}</strong><em>${label}</em></span>`).join('')}
    </div>
    <div class="row g-3 g-lg-4 align-items-start mt-2 contact-locations-split">
      <div class="col-lg-7">
        <div class="row g-3 contact-location-stack">
          ${locationCards}
        </div>
      </div>
      <div class="col-lg-5 mt-3 mt-lg-0">
        ${getInTouchForm}
      </div>
    </div>
  </div>
</section>

<section class="py-5 contact-channels-band" style="background: var(--bg-dark, #05070d);">
  <div class="container pt-3 pb-5">
    <span class="sd-eyebrow mb-3" data-gsap="fadeIn">How We Can Help</span>
    <h2 class="sd-section-title mb-4" data-gsap="textReveal">Choose the best path to connect with our team</h2>
    <div class="row g-4 align-items-stretch">
      ${channels
        .map(
          ([title, body, icon], idx) => `
            <div class="col-lg-4 d-flex">
              <article class="v5-glass-card contact-channel-card glass-panel-card h-100 p-4" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.06, 0.24)}" data-gsap-hover="lift">
                <div class="sd-industry-icon-box mb-3" data-gsap="scaleIn" data-gsap-delay="0.05"><i class="bi ${icon}" aria-hidden="true"></i></div>
                <h3 class="text-white h4 fw-bold" data-gsap="textReveal" data-gsap-delay="0.1">${title}</h3>
                <p class="text-white-50" data-gsap="fadeIn" data-gsap-delay="0.16">${body}</p>
              </article>
            </div>`,
        )
        .join('')}
    </div>
  </div>
</section>`
}

function technologyHtml() {
  const platforms = [
    ['AWS', '/technology/aws', 'Cloud migration, modernization, data platforms, and managed services on AWS.', 'bi-cloud-fill'],
    ['Azure', '/technology/azure', 'Enterprise Microsoft cloud programs, integration, analytics, and AI foundations.', 'bi-microsoft'],
    ['Google Cloud', '/technology/gcp', 'Data, AI, app modernization, and infrastructure transformation on GCP.', 'bi-google'],
    ['Databricks', '/technology/databricks', 'Lakehouse, ML, governance, and streaming analytics engineering.', 'bi-database-fill'],
    ['Salesforce', '/technology/salesforce', 'CRM modernization, experience cloud, service automation, and AI-assisted workflows.', 'bi-cloud-check-fill'],
    ['ServiceNow', '/technology/servicenow', 'Workflow automation, ITSM modernization, and enterprise service management.', 'bi-diagram-3-fill'],
  ]

  return `
<section class="py-5" style="background: var(--bg-dark, #05070d);">
  <div class="container py-5">
    <div class="row g-4">
      ${platforms
        .map(
          ([title, href, body, icon], idx) => `
            <div class="col-lg-4 col-md-6 d-flex">
              <article class="v5-glass-card technology-platform-card glass-panel-card h-100 p-4" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.05, 0.3)}" data-gsap-hover="lift">
                <div class="sd-industry-icon-box mb-3" data-gsap="scaleIn" data-gsap-delay="0.05"><i class="bi ${icon}" aria-hidden="true"></i></div>
                <h3 class="text-white h4 fw-bold" data-gsap="textReveal" data-gsap-delay="0.1">${title}</h3>
                <p class="text-white-50" data-gsap="fadeIn" data-gsap-delay="0.16">${body}</p>
                <a href="${href}" class="v5-btn-outline v5-btn-sm motion-cta-button text-decoration-none" data-gsap="scaleIn" data-gsap-delay="0.2" data-gsap-hover="lift">Open Platform <i class="bi bi-arrow-right ms-2"></i></a>
              </article>
            </div>`,
        )
        .join('')}
    </div>
  </div>
</section>`
}

function productHtml() {
  return `
<section class="py-5" style="background: var(--bg-dark, #05070d);">
  <div class="container py-5">
    <div class="row g-4 align-items-stretch">
      <div class="col-lg-6 d-flex">
        <article class="v5-glass-card product-glass-card h-100 p-4 p-lg-5" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
          <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Observability</span>
          <h2 class="text-white fw-bold mb-3" data-gsap="textReveal" data-gsap-delay="0.1">Observability Accelerator</h2>
          <p class="text-white-50" data-gsap="fadeIn" data-gsap-delay="0.16">Accelerate multi-cloud monitoring with ready-to-use observability patterns and intelligent operations.</p>
          <a href="/product/observability-accelerator" class="v5-btn-primary motion-cta-button text-decoration-none" data-gsap="scaleIn" data-gsap-delay="0.22" data-gsap-hover="lift">View Product</a>
        </article>
      </div>
      <div class="col-lg-6 d-flex">
        <article class="v5-glass-card product-glass-card h-100 p-4 p-lg-5" data-gsap="cardReveal" data-gsap-delay="0.14" data-gsap-hover="lift">
          <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Accelerators</span>
          <h2 class="text-white fw-bold mb-3" data-gsap="textReveal" data-gsap-delay="0.1">IP & Accelerators</h2>
          <p class="text-white-50" data-gsap="fadeIn" data-gsap-delay="0.16">Explore pre-built AI platforms and reusable solution accelerators for enterprise teams.</p>
          <a href="/ip-accelerators" class="v5-btn-outline motion-cta-button text-decoration-none" data-gsap="scaleIn" data-gsap-delay="0.22" data-gsap-hover="lift">Explore Accelerators</a>
        </article>
      </div>
    </div>
  </div>
</section>`
}

async function updateNavigation(payload: PayloadClient) {
  const navigation = await payload.findGlobal({ slug: 'navigation', depth: 0 }).catch(() => null)
  const current = (navigation && typeof navigation === 'object' ? navigation : {}) as Record<string, unknown>
  const existing = Array.isArray(current.items) ? (current.items as Array<{ label?: string; href?: string }>) : []
  const desired = [
    { label: 'Capabilities', href: '/capabilities' },
    { label: 'Technology', href: '/technology' },
    { label: 'IP & Accelerators', href: '/ip-accelerators' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'Blogs', href: '/blogs' },
    { label: 'Whitepapers', href: '/whitepapers' },
    { label: 'Who We Are', href: '/about-us' },
    { label: 'Careers', href: '/careers' },
  ]

  const extra = existing.filter((item) => {
    const href = String(item.href || '').trim()
    if (!href) return false
    if (href === '/services' || href.startsWith('/services/')) return false
    return !desired.some((next) => next.href === href)
  })

  await payload.updateGlobal({
    slug: 'navigation',
    data: {
      ...current,
      items: [...desired, ...extra],
      headerCTA: { label: 'Contact Us', href: '/contact' },
    } as never,
  })
}

async function updateSiteSettingsContact(payload: PayloadClient) {
  const siteSettings = await payload.findGlobal({ slug: 'siteSettings', depth: 0 }).catch(() => null)
  const current = (siteSettings && typeof siteSettings === 'object' ? siteSettings : {}) as Record<string, unknown>

  await payload.updateGlobal({
    slug: 'siteSettings',
    data: {
      ...current,
      contact: {
        email: HQ_EMAIL,
        phone: HQ_PHONE,
        address: HQ_ADDRESS,
      },
    } as never,
  })
}

async function updateFooterLinks(payload: PayloadClient) {
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0 }).catch(() => null)
  const current = (footer && typeof footer === 'object' ? footer : {}) as Record<string, unknown>

  const existingContact =
    typeof current.contactSection === 'object' && current.contactSection !== null
      ? (current.contactSection as Record<string, unknown>)
      : {}
  const existingBrand =
    typeof current.brand === 'object' && current.brand !== null
      ? (current.brand as Record<string, unknown>)
      : {}

  const contactDetails = [
    { label: 'HQ Address', value: FOOTER_HQ_ADDRESS_LINE, icon: 'bi bi-geo-alt-fill' },
    { label: 'Phone', value: HQ_PHONE, icon: 'bi bi-telephone-fill' },
    { label: 'Email', value: HQ_EMAIL, icon: 'bi bi-envelope-fill' },
  ]

  /** Replace columns entirely so legacy "Contact" (or other) columns are not left alongside "Company" (4+ cols broke the footer row). */
  const columns = [
    {
      title: 'Offerings',
      links: [
        { label: 'Capabilities', href: '/capabilities' },
        { label: 'Technology', href: '/technology' },
        { label: 'Case Studies', href: '/case-studies' },
      ],
    },
    {
      title: 'Products',
      links: [
        { label: 'Products', href: '/product' },
        { label: 'Clair-AI', href: CLAIR_AI_EXTERNAL_URL },
        { label: 'IP & Accelerators', href: '/ip-accelerators' },
        { label: 'Observability Accelerator', href: '/product/observability-accelerator' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Who We Are', href: '/about-us' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    },
  ]

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      ...current,
      columns,
      legalLinks: [{ label: 'Privacy Policy', href: '/privacy-policy' }],
      contactSection: {
        ...existingContact,
        titleSubline: existingContact.titleSubline || 'that Drive',
        hubsTitle: existingContact.hubsTitle || 'Global Hubs',
        highlightColor: existingContact.highlightColor || '#3B96FF',
        contactColumnAddress: existingContact.contactColumnAddress || FOOTER_HQ_ADDRESS_LINE,
        hubs:
          Array.isArray(existingContact.hubs) && existingContact.hubs.length > 0
            ? existingContact.hubs
            : defaultGlobalHubEntries(),
        details: contactDetails,
      },
      brand: {
        ...existingBrand,
        locationsTitle: existingBrand.locationsTitle || 'Global Locations',
        locations: existingBrand.locations || GLOBAL_LOCATIONS_LINE,
      },
    } as never,
  })
}

async function ensureCapabilitiesPage(payload: PayloadClient) {
  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'capabilities' } } as never,
    limit: 1,
    depth: 0,
  })

  if (!found.docs[0]) {
    const portfolioBlock = await buildCapabilityPortfolioBlockFromPages(payload)
    const hero = defaultCapabilitiesLayoutBlocks()[0]
    await payload.create({
      collection: 'pages',
      data: {
        slug: 'capabilities',
        title: 'Capabilities',
        pageType: 'marketing',
        legacySourcePath: '/capabilities',
        mainContent: null,
        layout: [hero, portfolioBlock],
      } as never,
    })
    console.log('Created Pages → capabilities')
    return
  }

  await payload.update({
    collection: 'pages',
    id: found.docs[0].id as never,
    data: {
      title: 'Capabilities',
      pageType: 'marketing',
      legacySourcePath: '/capabilities',
    } as never,
  })

  const existing = found.docs[0] as Record<string, unknown>
  const layout = Array.isArray(existing.layout) ? (existing.layout as Record<string, unknown>[]) : []

  if (!layoutHasCapabilityPortfolioBlock(layout)) {
    const portfolioBlock = await buildCapabilityPortfolioBlockFromPages(payload)
    const nextLayout = migrateLayoutToCapabilityPortfolioBlock(layout, portfolioBlock)
    await payload.update({
      collection: 'pages',
      id: found.docs[0].id as never,
      data: { layout: nextLayout } as never,
    })
    console.log('Updated Pages → capabilities (capabilityPortfolio block)')
    return
  }

  const next = ensureCapabilitiesPortfolioBlock(existing)
  if (next.layout !== existing.layout) {
    await payload.update({
      collection: 'pages',
      id: found.docs[0].id as never,
      data: { layout: next.layout } as never,
    })
  }
}

async function run() {
  const payload = await getPayloadClient()

  await upsertPage(payload, 'industries', {
    title: 'Industries',
    pageType: 'marketing',
    seo: { noIndex: true },
    legacySourcePath: '/industries',
    mainContent: null,
    layout: [
      pageHero({
        eyebrow: 'INDUSTRIES',
        title: 'Industry-Focused Digital Transformation',
        subtitle: 'AI, cloud, data, and platform engineering programs shaped around the realities of each sector.',
        breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Industries' }],
        ctas: [
          { label: 'Explore Capabilities', href: '/capabilities', variant: 'v5-primary' },
          { label: 'View Case Studies', href: '/case-studies', variant: 'v5-outline' },
        ],
      }),
      htmlBlock('Industry landing cards', industriesHtml()),
    ],
  })

  await upsertPage(payload, 'contact', {
    title: 'Contact',
    pageType: 'marketing',
    legacySourcePath: '/contact',
    mainContent: null,
    layout: [
      pageHero({
        eyebrow: 'GET IN TOUCH',
        title: 'Start a Conversation with Info Services',
        subtitle: 'Reach out for AI, cloud, data, product engineering, and enterprise modernization programs.',
        breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Contact' }],
        ctas: [
          { label: CONTACT_HERO_CTA_LABEL, href: '#contact-page-form', variant: 'v5-primary' },
          { label: 'Explore Capabilities', href: '/capabilities', variant: 'v5-outline' },
        ],
      }),
      htmlBlock('Contact channels', contactHtml()),
    ],
  })

  await ensureCapabilitiesPage(payload)

  await upsertPage(payload, 'technology', {
    title: 'Technology',
    pageType: 'marketing',
    legacySourcePath: '/technology',
    mainContent: null,
    layout: [
      pageHero({
        eyebrow: 'TECHNOLOGY',
        title: 'Platform Expertise for Enterprise Scale',
        subtitle: 'Cloud, data, AI, and business platform practices connected to measurable transformation outcomes.',
        breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Technology' }],
        ctas: [{ label: 'Explore Platforms', href: '#platforms', variant: 'v5-primary' }],
      }),
      htmlBlock('Technology platform cards', technologyHtml().replace('<section class="py-5"', '<section id="platforms" class="py-5"')),
    ],
  })

  await upsertPage(payload, 'product', {
    title: 'Products',
    pageType: 'marketing',
    legacySourcePath: '/product',
    mainContent: null,
    layout: [
      pageHero({
        eyebrow: 'PRODUCTS',
        title: 'Reusable Products and Accelerators',
        subtitle: 'Purpose-built platforms and accelerators designed to shorten delivery cycles and improve operational outcomes.',
        breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Products' }],
        ctas: [{ label: 'Explore Accelerators', href: '/ip-accelerators', variant: 'v5-primary' }],
      }),
      htmlBlock('Product landing cards', productHtml()),
    ],
  })

  await upsertPage(payload, 'privacy-policy', {
    title: 'Privacy Policy',
    pageType: 'marketing',
    legacySourcePath: '/privacy-policy',
    seo: {
      metaTitle: 'Privacy Policy | Data Protection & Compliance',
      metaDescription:
        'Learn about our commitment to safeguarding your data and privacy, including how we use cookies and tracking technologies.',
    },
    mainContent: null,
    layout: [
      pageHero({
        eyebrow: 'LEGAL',
        title: 'PRIVACY POLICY',
        subtitle: 'How we protect and process your information.',
        breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }],
      }),
      htmlBlock('Privacy policy body', getPrivacyPolicyBodyHtml()),
    ],
  })

  await updateNavigation(payload)
  await updateSiteSettingsContact(payload)
  await updateFooterLinks(payload)

  console.log('Ensured industries, contact, capabilities, technology, product, privacy-policy pages, and footer links.')
  process.exit(0)
}

void run().catch((error) => {
  console.error(error)
  process.exit(1)
})
