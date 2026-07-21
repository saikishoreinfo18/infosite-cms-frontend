'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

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

const DEFAULT_TABS: IndustryTab[] = [
  { tabKey: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
  { tabKey: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
  { tabKey: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
]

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
  const tabItems = (Array.isArray(tabs) && tabs.length ? tabs : DEFAULT_TABS).filter((t) => String(t?.label || '').trim())
  const bulletItems = (Array.isArray(bullets) ? bullets : [])
    .map((b) => String(b?.text || '').trim())
    .filter(Boolean)
  while (bulletItems.length < 4) bulletItems.push('Outcome-led roadmaps aligned to business KPIs.')

  if (!tabItems.length) return null

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    el.dispatchEvent(new CustomEvent('site-content-ready', { bubbles: true }))
  }, [tabItems.length])

  return (
    <section ref={rootRef} className="sd-industries-section">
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
        <div className="sd-industry-grid">
          {tabItems.map((entry, idx) => (
            <button
              key={entry.tabKey || entry.label}
              type="button"
              data-industry-id={entry.tabKey || `tab-${idx}`}
              className="sd-industry-card"
              data-gsap="scaleIn"
              data-gsap-delay={String(Math.min(idx * 0.04, 0.24))}
              data-gsap-hover="lift"
            >
              <div className="sd-industry-icon-box">
                <i className={`bi ${entry.icon || 'bi-building'}`} aria-hidden="true" />
              </div>
              <span className="sd-industry-name">{entry.label}</span>
            </button>
          ))}
        </div>
        <div className="sd-industry-bullets">
          <div className="sd-industry-tab-panel">
            <div className="sd-industry-panel-copy" data-gsap="cardReveal" data-gsap-delay="0.08">
              {panelTag ? (
                <span className="sd-pane-tag" data-gsap="fadeIn" data-gsap-delay="0.05">
                  {panelTag}
                </span>
              ) : null}
              {panelTitle ? (
                <h3 className="sd-pane-title" data-gsap="textReveal" data-gsap-delay="0.1">
                  {panelTitle}
                </h3>
              ) : null}
              {panelLead ? (
                <p className="sd-pane-lead" data-gsap="fadeIn" data-gsap-delay="0.16">
                  {panelLead}
                </p>
              ) : null}
              <div className="row g-4">
                <div className="col-lg-6">
                  <ul className="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.2">
                    <li>
                      <span className="sd-bullet-dot" />
                      {bulletItems[0]}
                    </li>
                    <li>
                      <span className="sd-bullet-dot" />
                      {bulletItems[1]}
                    </li>
                  </ul>
                </div>
                <div className="col-lg-6">
                  <ul className="sd-bullet-list" data-gsap="fadeIn" data-gsap-delay="0.24">
                    <li>
                      <span className="sd-bullet-dot" />
                      {bulletItems[2]}
                    </li>
                    <li>
                      <span className="sd-bullet-dot" />
                      {bulletItems[3]}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <aside className="sd-industry-panel-visual" data-gsap="scaleIn" data-gsap-delay="0.16">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={resolvePublicAssetUrl('/legacy/images/page-bg.svg')} alt="" loading="lazy" />
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}
