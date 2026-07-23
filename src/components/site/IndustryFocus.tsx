'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'

import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

export type IndustryTab = {
  tabKey?: string | null
  label?: string | null
  icon?: string | null
}

type Props = {
  eyebrow?: string | null
  title?: string | null
  ctaLabel?: string | null
  ctaHref?: string | null
  panelTag?: string | null
  panelTitle?: string | null
  panelLead?: string | null
  bullets?: { text?: string | null }[] | null
  tabs?: IndustryTab[] | null
}

type IndustryCopy = {
  title: string
  summary: string
  icon: string
  bullets: string[]
  image: string
}

const FULL_TABS: IndustryTab[] = [
  { tabKey: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
  { tabKey: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
  { tabKey: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
  { tabKey: 'automotive', label: 'Automotive', icon: 'bi-car-front-fill' },
  { tabKey: 'retail', label: 'Supply Chain', icon: 'bi-truck' },
  { tabKey: 'fintech', label: 'Fintech', icon: 'bi-bank' },
]

const INDUSTRY_COPY: Record<string, IndustryCopy> = {
  media: {
    title: 'Media platforms engineered for engagement',
    summary:
      'Accelerate audience growth and content performance with cloud-native media operations and data-informed monetization.',
    icon: 'bi-play-btn-fill',
    image: '/legacy/images/services-industries/industries/Media-and-Ent.jpg',
    bullets: [
      'Audience intelligence and content optimization with AI-powered insights.',
      'Cloud media pipelines for ingest, processing, and distribution at scale.',
      'Ad-tech and mar-tech integration with privacy-aware measurement.',
      'Resilient platform operations for high-traffic live and VOD experiences.',
    ],
  },
  manufacturing: {
    title: 'Manufacturing transformation with AI + IoT',
    summary:
      'Build smarter production ecosystems through predictive operations, quality automation, and scalable industrial data foundations.',
    icon: 'bi-gear-fill',
    image: '/legacy/images/services-industries/industries/Manufacturing.jpg',
    bullets: [
      'Industrial IoT and digital twin patterns for production efficiency.',
      'AI-driven quality inspection and anomaly detection across lines.',
      'Planning and procurement optimization using unified operational data.',
      'Scalable platform governance from pilot plants to global rollouts.',
    ],
  },
  healthcare: {
    title: 'Healthcare modernization with secure intelligence',
    summary:
      'Deliver patient-centric innovation with compliant, data-driven workflows designed for care outcomes and operational efficiency.',
    icon: 'bi-heart-pulse',
    image: '/legacy/images/services-industries/industries/Healthcare.jpg',
    bullets: [
      'Patient-centric AI workflows that improve outcomes while reducing operational burden.',
      'Compliance-ready architecture with HIPAA-first security and governance controls.',
      'Interoperability patterns that connect EHR, claims, and care management systems.',
      'Accelerated rollout with measurable clinical and business KPIs.',
    ],
  },
  automotive: {
    title: 'Automotive platforms for connected operations',
    summary:
      'Scale engineering and factory intelligence with resilient platforms, analytics, and automation built for speed and reliability.',
    icon: 'bi-car-front-fill',
    image: '/legacy/images/services-industries/industries/Automotive.jpg',
    bullets: [
      'Connected-vehicle analytics and AI copilots for engineering and service teams.',
      'Factory modernization initiatives across quality, predictive maintenance, and uptime.',
      'Supply-chain visibility with event-driven orchestration and forecast intelligence.',
      'Cloud-native platform engineering for faster product innovation cycles.',
    ],
  },
  retail: {
    title: 'Supply chain and retail optimization at scale',
    summary:
      'Unify demand, fulfillment, and customer insights to improve margins and deliver seamless omnichannel operations.',
    icon: 'bi-truck',
    image: '/legacy/images/services-industries/industries/Supply-Chain.jpg',
    bullets: [
      'Demand forecasting and inventory optimization across omnichannel operations.',
      'Personalization and recommendation engines that lift conversion and retention.',
      'Store and fulfillment analytics for margin, speed, and customer satisfaction.',
      'Composable commerce foundations for rapid campaign and catalog changes.',
    ],
  },
  fintech: {
    title: 'Fintech innovation with trust, speed, and control',
    summary:
      'Strengthen digital financial experiences while protecting transactions through scalable governance and real-time intelligence.',
    icon: 'bi-bank',
    image: '/legacy/images/services-industries/industries/Fintech.jpg',
    bullets: [
      'Risk-aware automation and real-time fraud detection at transaction scale.',
      'Modern data platforms for regulatory reporting and audit-ready controls.',
      'Customer 360 + intelligent servicing for faster, personalized financial experiences.',
      'Secure-by-design delivery aligned to banking and payments compliance standards.',
    ],
  },
}

function resolveTabs(tabs: IndustryTab[] | null | undefined): IndustryTab[] {
  const fromCms = (Array.isArray(tabs) ? tabs : [])
    .map((t) => ({
      tabKey: String(t?.tabKey || '').trim(),
      label: String(t?.label || '').trim(),
      icon: String(t?.icon || '').trim(),
    }))
    .filter((t) => t.label)

  // Thin CMS defaults (≤3 generic tabs) → use full interactive catalog.
  if (fromCms.length < 4) return FULL_TABS

  return fromCms.map((t, idx) => ({
    tabKey: t.tabKey || `tab-${idx}`,
    label: t.label,
    icon: t.icon || 'bi-building',
  }))
}

export function IndustryFocus({
  eyebrow,
  title,
  ctaLabel,
  ctaHref,
  panelTag,
  panelTitle,
  panelLead,
  bullets,
  tabs,
}: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const tabItems = useMemo(() => resolveTabs(tabs), [tabs])
  const [activeId, setActiveId] = useState(() => String(tabItems[0]?.tabKey || 'media'))

  useEffect(() => {
    if (!tabItems.some((t) => t.tabKey === activeId) && tabItems[0]?.tabKey) {
      setActiveId(String(tabItems[0].tabKey))
    }
  }, [tabItems, activeId])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    // Mark upgraded so legacy service-tabs.js does not re-wire / clobber React state.
    el.setAttribute('data-industry-upgraded', '1')
    el.setAttribute('data-industry-wired', '1')
    el.dispatchEvent(new CustomEvent('site-content-ready', { bubbles: true }))
  }, [tabItems.length])

  if (!tabItems.length) return null

  const copy = INDUSTRY_COPY[activeId]
  const cmsBullets = (Array.isArray(bullets) ? bullets : [])
    .map((b) => String(b?.text || '').trim())
    .filter(Boolean)
  const activeBullets = copy?.bullets?.length
    ? copy.bullets
    : cmsBullets.length
      ? cmsBullets
      : ['Outcome-led roadmaps aligned to business KPIs.']
  while (activeBullets.length < 4) activeBullets.push('Outcome-led roadmaps aligned to business KPIs.')

  const activeTitle = copy?.title || panelTitle || 'Tailored solutions aligned to business outcomes'
  const activeLead =
    copy?.summary ||
    panelLead ||
    'Use the tabs above to view sector-specific focus areas and implementation themes.'
  const activeTag = panelTag || 'Industry blueprint'
  const activeIcon = copy?.icon || tabItems.find((t) => t.tabKey === activeId)?.icon || 'bi-building'
  const activeImage = resolvePublicAssetUrl(copy?.image || '/legacy/images/page-bg.svg')
  const activeLabel = tabItems.find((t) => t.tabKey === activeId)?.label || activeId

  return (
    <section ref={rootRef} className="sd-industries-section" data-industry-upgraded="1" data-industry-wired="1">
      <div className="container position-relative z-1">
        <div className="row align-items-end sd-section-header mb-4">
          <div className="col-lg-7">
            {eyebrow ? (
              <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                {eyebrow}
              </span>
            ) : null}
            {title ? (
              <h2 className="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">
                {title}
              </h2>
            ) : null}
          </div>
          {ctaLabel ? (
            <div className="col-lg-5 text-lg-end mt-3 mt-lg-0">
              <Link
                href={ctaHref || '/industries'}
                className="v5-btn-outline text-decoration-none motion-cta-button"
                data-gsap="scaleIn"
                data-gsap-delay="0.18"
                data-gsap-hover="lift"
              >
                <span className="v5-btn-label">{ctaLabel}</span> <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>
          ) : null}
        </div>
        <div className="sd-industry-grid" role="tablist" aria-label="Industry focus">
          {tabItems.map((entry, idx) => {
            const id = String(entry.tabKey || `tab-${idx}`)
            const on = id === activeId
            return (
              <button
                key={id}
                type="button"
                role="tab"
                data-industry-id={id}
                className={`sd-industry-card${on ? ' active' : ''}`}
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                data-gsap="scaleIn"
                data-gsap-delay={String(Math.min(idx * 0.04, 0.24))}
                data-gsap-hover="lift"
                onClick={() => setActiveId(id)}
              >
                <div className="sd-industry-icon-box">
                  <i className={`bi ${entry.icon || 'bi-building'}`} aria-hidden="true" />
                </div>
                <span className="sd-industry-name">{entry.label}</span>
              </button>
            )
          })}
        </div>
        <div className="sd-industry-bullets">
          <div className="sd-industry-tab-panel">
            <div className="sd-industry-panel-copy" data-gsap="cardReveal" data-gsap-delay="0.08">
              <span className="sd-pane-tag" data-gsap="fadeIn" data-gsap-delay="0.05">
                {activeTag}
              </span>
              <h3 className="sd-pane-title" data-gsap="textReveal" data-gsap-delay="0.1">
                {activeTitle}
              </h3>
              <p className="sd-pane-lead" data-gsap="fadeIn" data-gsap-delay="0.16">
                {activeLead}
              </p>
              <div className="row g-4">
                <div className="col-lg-6">
                  <ul className="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.2">
                    <li>
                      <span className="sd-bullet-dot" />
                      {activeBullets[0]}
                    </li>
                    <li>
                      <span className="sd-bullet-dot" />
                      {activeBullets[1]}
                    </li>
                  </ul>
                </div>
                <div className="col-lg-6">
                  <ul className="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.24">
                    <li>
                      <span className="sd-bullet-dot" />
                      {activeBullets[2]}
                    </li>
                    <li>
                      <span className="sd-bullet-dot" />
                      {activeBullets[3]}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <aside className="sd-industry-panel-visual" data-gsap="scaleIn" data-gsap-delay="0.16">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeImage} alt={String(activeLabel)} loading="lazy" />
              <div className="sd-industry-panel-badge">
                <i className={`bi ${activeIcon}`} aria-hidden="true" />
                <span>{activeLabel}</span>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}
