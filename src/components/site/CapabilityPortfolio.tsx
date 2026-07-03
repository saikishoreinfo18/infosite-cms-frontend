'use client'

import Link from 'next/link'

import { resolveAssetUrl, resolveMediaURL } from '@/lib/mediaUrl'

export type CapabilityPortfolioCard = {
  id?: string | null
  title?: string | null
  excerpt?: string | null
  href?: string | null
  image?: unknown
  legacyImageUrl?: string | null
}

type Props = {
  eyebrow?: string | null
  title?: string | null
  cards?: CapabilityPortfolioCard[] | null
  serverURL?: string
}

function cardImageSrc(card: CapabilityPortfolioCard, serverURL?: string): string {
  const uploaded = resolveMediaURL(card.image as never, serverURL)
  if (uploaded) return uploaded
  const legacy = resolveAssetUrl(card.legacyImageUrl || undefined, serverURL)
  if (legacy) return legacy
  return resolveAssetUrl('/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg', serverURL) || ''
}

export function CapabilityPortfolio({ eyebrow, title, cards, serverURL }: Props) {
  const items = Array.isArray(cards) ? cards.filter((c) => String(c?.title || '').trim()) : []
  if (!items.length) return null

  return (
    <section
      className="services-parallax-section theme-v2-section home-v2-purple-band home-v2-section--grid py-5"
      data-capability-portfolio
    >
      <div className="container">
        <div className="row justify-content-center text-center mb-4">
          <div className="col-xl-9">
            {eyebrow ? (
              <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                {eyebrow}
              </span>
            ) : null}
            {title ? (
              <h2 className="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.12">
                {title}
              </h2>
            ) : null}
          </div>
        </div>
        <div className="parallax-stack">
          {items.map((card, idx) => {
            const flip = idx % 2 === 1
            const href = String(card.href || '#').trim() || '#'
            const imgSrc = cardImageSrc(card, serverURL)
            return (
              <article
                key={card.id || `${card.title}-${idx}`}
                className="parallax-card parallax-card-upgraded"
                data-gsap="cardReveal"
                data-gsap-delay={String(Math.min(idx * 0.08, 0.32))}
                data-gsap-hover="lift"
              >
                <div className="row g-4 align-items-center">
                  <div className={`col-lg-7${flip ? ' order-lg-2' : ''}`}>
                    <span className="home-v2-kicker theme-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.12">
                      Capability
                    </span>
                    <h3 className="parallax-title" data-gsap="textReveal" data-gsap-delay="0.18">
                      {card.title}
                    </h3>
                    {card.excerpt ? (
                      <p className="parallax-desc" data-gsap="fadeIn" data-gsap-delay="0.24">
                        {card.excerpt}
                      </p>
                    ) : null}
                    <Link href={href} className="sd-pane-cta">
                      Explore capability <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className={`col-lg-5${flip ? ' order-lg-1' : ''}`}>
                    <div className="parallax-visual-container">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgSrc} className="parallax-img" alt={String(card.title || '')} loading="lazy" />
                      <div className="parallax-visual-glow" />
                      <div className="parallax-visual-badge">
                        <span data-gsap="countUp" data-gsap-delay="0.18">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
