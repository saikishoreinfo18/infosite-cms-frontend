'use client'

import Link from 'next/link'

import { resolveCaseStudyCoverUrl } from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

export type CaseStudyCard = {
  title?: string | null
  tag?: string | null
  href?: string | null
  legacyImageUrl?: string | null
  caseStudy?: { slug?: string; title?: string; industry?: string; coverImage?: unknown } | string | null
}

type Props = {
  eyebrow?: string | null
  title?: string | null
  ctaLabel?: string | null
  ctaHref?: string | null
  cards?: CaseStudyCard[] | null
}

function cardHref(card: CaseStudyCard): string {
  if (card.href) return String(card.href)
  const rel = card.caseStudy
  if (rel && typeof rel === 'object' && rel.slug) return `/case-studies/${rel.slug}`
  return '/case-studies'
}

function cardTitle(card: CaseStudyCard): string {
  const raw = card.title || (typeof card.caseStudy === 'object' && card.caseStudy ? card.caseStudy.title : null)
  if (raw && (raw.includes('Bank') || raw.includes('Auto Giant') || raw.includes('Driving'))) {
    return 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer'
  }
  if (raw) return String(raw)
  return 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer'
}

function cardTag(card: CaseStudyCard): string {
  if (card.tag) return String(card.tag)
  const rel = card.caseStudy
  if (rel && typeof rel === 'object' && rel.industry) return String(rel.industry)
  return 'Case Study'
}

function cardImage(card: CaseStudyCard): string {
  if (card.legacyImageUrl) return resolvePublicAssetUrl(String(card.legacyImageUrl))
  const rel = card.caseStudy
  if (rel && typeof rel === 'object') {
    const fromRel = resolveCaseStudyCoverUrl(rel as Record<string, unknown>)
    if (fromRel) return fromRel
  }
  return resolvePublicAssetUrl('/legacy/images/placeholders/mega-card-placeholder.svg')
}

export function CaseStudiesRow({ eyebrow, title, ctaLabel, ctaHref, cards }: Props) {
  const items = Array.isArray(cards) ? cards.filter((c) => cardTitle(c)) : []
  if (!items.length) return null

  return (
    <section id="outcomes" className="sd-cases-section">
      <div className="container">
        <div className="row align-items-end sd-section-header mb-0">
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
                href={ctaHref || '/case-studies'}
                className="v5-btn-outline text-decoration-none motion-cta-button"
                data-gsap="scaleIn"
                data-gsap-delay="0.18"
                data-gsap-hover="lift"
              >
                {ctaLabel} <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>
          ) : null}
        </div>
        <div className="row g-4 mt-4 align-items-stretch">
          {items.map((card, idx) => {
            const href = cardHref(card)
            const heading = cardTitle(card)
            const image = cardImage(card)
            return (
              <div key={`${heading}-${idx}`} className="col-md-4 d-flex">
                <article
                  className="sd-case-card w-100 position-relative"
                  data-gsap="cardReveal"
                  data-gsap-delay={String(Math.min(idx * 0.06, 0.24))}
                  data-gsap-hover="lift"
                >
                  <div className="sd-case-image">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={heading} width={640} height={360} loading="lazy" />
                    <div className="sd-case-image-overlay" />
                  </div>
                  <div className="sd-case-body">
                    <span className="sd-case-tag">{cardTag(card)}</span>
                    <h3 className="sd-case-title">{heading}</h3>
                    <Link href={href} className="sd-case-cta stretched-link">
                      Read Full Story <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
