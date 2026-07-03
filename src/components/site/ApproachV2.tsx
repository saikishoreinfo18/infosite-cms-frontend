'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

export type ApproachV2QuickLink = {
  label?: string | null
  href?: string | null
}

export type ApproachV2Step = {
  icon?: string | null
  shortTitle?: string | null
  title?: string | null
  lead?: string | null
  quickLinks?: ApproachV2QuickLink[] | null
}

type Props = {
  eyebrow?: string | null
  title?: string | null
  lead?: string | null
  steps?: ApproachV2Step[] | null
}

function railDesc(lead: string): string {
  const t = lead.trim()
  if (t.length <= 155) return t
  return `${t.slice(0, 152)}…`
}

function outcomeSnapshot(stepIndex: number, serviceTitle: string) {
  const slug = serviceTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const caseStudyHref = `/case-studies?service=${encodeURIComponent(slug)}`
  const statA = `${(stepIndex + 2) * 10}%`
  const statB = `${(stepIndex + 1) * 2}x`
  const statC = `${(stepIndex + 2) * 4}+`

  return (
    <div className="sd-approach-v2-outcome-snapshot">
      <h4 className="sd-outcomes-title mb-0">Outcome Snapshot</h4>
      <p className="sd-outcomes-copy mb-0">
        Business impact delivered through measurable engineering outcomes and repeatable delivery accelerators.
      </p>
      <div className="sd-outcome-stats">
        <div className="sd-outcome-stat">
          <span className="sd-outcome-num">{statA}</span>
          <span className="sd-outcome-label">Faster Delivery</span>
        </div>
        <div className="sd-outcome-stat">
          <span className="sd-outcome-num">{statB}</span>
          <span className="sd-outcome-label">Productivity Gain</span>
        </div>
        <div className="sd-outcome-stat">
          <span className="sd-outcome-num">{statC}</span>
          <span className="sd-outcome-label">Key Outcomes</span>
        </div>
      </div>
      <Link href={caseStudyHref} className="sd-case-link mt-3">
        View Related Case Studies
        <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
      </Link>
    </div>
  )
}

export function ApproachV2({ eyebrow, title, lead, steps }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const items = Array.isArray(steps) ? steps.filter((s) => String(s?.title || '').trim()) : []
  if (!items.length) return null

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    el.dispatchEvent(new CustomEvent('site-content-ready', { bubbles: true }))
  }, [items.length])

  return (
    <section
      ref={rootRef}
      className="sd-approach-v2 legacy-inner-section py-5"
      id="our-approach-v2"
      aria-label="Services"
    >
      <div className="container">
        <div className="sd-cap-header mb-4 mb-lg-5">
          {eyebrow ? (
            <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
              {eyebrow}
            </span>
          ) : null}
          {title ? (
            <h2 className="sd-section-title mb-2" data-gsap="textReveal" data-gsap-delay="0.1">
              {title}
            </h2>
          ) : null}
          {lead ? (
            <p className="sd-section-lead text-white-50 mb-0" data-gsap="fadeIn" data-gsap-delay="0.14">
              {lead}
            </p>
          ) : null}
        </div>
        <div className="sd-approach-v2-shell">
          <div className="row g-0 flex-lg-nowrap align-items-lg-stretch">
            <div className="col-lg-5 col-xl-4 sd-approach-v2-rail border-bottom border-lg-bottom-0 border-lg-end border-white border-opacity-10 position-relative">
              <div className="sd-approach-v2-rail-inner">
                <div className="sd-approach-v2-rail-scroll">
                  {items.map((step, idx) => {
                    const num = String(idx + 1).padStart(2, '0')
                    const desc = railDesc(String(step.lead || ''))
                    return (
                      <button
                        key={`${step.title}-${idx}`}
                        type="button"
                        className={`sd-approach-v2-rail-btn${idx === 0 ? ' active' : ''}`}
                        data-v2-step={idx}
                        id={`v2-rail-${idx}`}
                      >
                        <span className="sd-approach-v2-rail-num">{num}</span>
                        <span className="sd-approach-v2-rail-icon">
                          <i className={`bi ${step.icon || 'bi-cpu-fill'}`} aria-hidden="true" />
                        </span>
                        <span className="sd-approach-v2-rail-text">
                          <span className="sd-approach-v2-rail-title">{step.shortTitle || step.title}</span>
                          <span className="sd-approach-v2-rail-desc">{desc}</span>
                        </span>
                        <span className="sd-approach-v2-rail-arrow">
                          <i className="bi bi-chevron-right" aria-hidden="true" />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="col-lg-7 col-xl-8 sd-approach-v2-main">
              <div className="sd-approach-v2-service-panel" id="outcomes">
                {items.map((step, idx) => {
                  const links = Array.isArray(step.quickLinks) ? step.quickLinks : []
                  return (
                    <div
                      key={`head-${step.title}-${idx}`}
                      className={`sd-approach-v2-stephead${idx === 0 ? ' active' : ''}`}
                      data-v2-stephead={idx}
                    >
                      <h3 className="sd-pane-title mb-2" data-gsap="textReveal" data-gsap-delay="0.1">
                        {step.title}
                      </h3>
                      {step.lead ? (
                        <p className="sd-pane-lead mb-0" data-gsap="fadeIn" data-gsap-delay="0.16">
                          {step.lead}
                        </p>
                      ) : null}
                      {outcomeSnapshot(idx, String(step.title || ''))}
                      {links.length ? (
                        <div className="sd-approach-v2-quick-links">
                          <span className="sd-approach-v2-quick-links-label">Quick Links</span>
                          <div className="sd-approach-v2-quick-links-grid">
                            {links.map((link, li) => (
                              <Link
                                key={`${link.label}-${li}`}
                                href={link.href || '/case-studies'}
                                className="sd-approach-v2-case-link"
                              >
                                <i className="bi bi-file-earmark-text" aria-hidden="true" />
                                <span>{link.label}</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      <div className="sd-approach-v2-cta-row">
                        <span className="sd-approach-v2-cta-text">Ready to drive impact with this blueprint?</span>
                        <Link href="/contact" className="sd-approach-v2-journey-btn text-decoration-none">
                          <span>Start Your Journey</span>
                          <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
