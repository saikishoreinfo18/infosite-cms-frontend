'use client'

import { useEffect, useRef, useState } from 'react'
import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'
import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Testimonial = {
  quoteTitle?: string
  quote?: string
  author?: string
  avatar?: unknown
  avatarUrl?: string
}

export type HomeTestimonialsProps = {
  eyebrow?: string
  title?: string
  lead?: string
  items?: Testimonial[]
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    quoteTitle: 'Security Baked Into Delivery',
    quote:
      "Zero-trust wasn't a slide deck—it showed up in architecture reviews and sprint demos. We finally had security and speed on the same roadmap.",
    author: 'IT Director, Manufacturing',
    avatarUrl: '/legacy/images/clients/ford.png',
  },
  {
    quoteTitle: 'Faster Time-to-Insight',
    quote:
      "Dashboards that used to take weeks now ship in days. The team understood our constraints and didn't force a one-size-fits-all stack on us.",
    author: 'VP, Business Intelligence',
    avatarUrl: '/legacy/images/clients/canada-life.png',
  },
  {
    quoteTitle: 'Our AI Agents Got Smarter',
    quote:
      'Info Services helped us build smart AI agents using Amazon Bedrock. From voice to email, they made it easy to launch fast and grow quickly.',
    author: 'SMARTOFAI',
    avatarUrl: '/legacy/images/clients/harrys.png',
  },
  {
    quoteTitle: 'Cloud Scale Without the Drag',
    quote:
      'Their teams met us where we were—legacy, risk, and all—and delivered a migration playbook we could run with ease.',
    author: 'Enterprise Partner',
    avatarUrl: '/legacy/images/clients/hbo.png',
  },
  {
    quoteTitle: 'Data We Could Finally Trust',
    quote:
      'Governance, observability, and Gen AI came together in one roadmap. Our analysts spend time on decisions, not data cleanup.',
    author: 'Data & Analytics Lead',
    avatarUrl: '/legacy/images/clients/kyndryl.png',
  },
]

export function HomeTestimonials({
  eyebrow = 'TESTIMONIALS',
  title = 'Hear it from our Clients',
  lead,
  items = [],
}: HomeTestimonialsProps) {
  const requiredCards: Testimonial[] = [
    {
      quoteTitle: 'Security Baked Into Delivery',
      quote:
        "Zero-trust wasn't a slide deck—it showed up in architecture reviews and sprint demos. We finally had security and speed on the same roadmap.",
      author: 'IT Director, Manufacturing',
      avatarUrl: '/legacy/images/clients/ford.png',
    },
    {
      quoteTitle: 'Faster Time-to-Insight',
      quote:
        "Dashboards that used to take weeks now ship in days. The team understood our constraints and didn't force a one-size-fits-all stack on us.",
      author: 'VP, Business Intelligence',
      avatarUrl: '/legacy/images/clients/canada-life.png',
    },
  ]

  const rawList = items && items.length > 0 ? items : DEFAULT_TESTIMONIALS
  const list = [
    ...requiredCards,
    ...rawList.filter(
      (item) =>
        item.quoteTitle !== 'Security Baked Into Delivery' &&
        item.quoteTitle !== 'Faster Time-to-Insight',
    ),
  ]
  const sectionRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [maxTranslatePx, setMaxTranslatePx] = useState(0)

  useEffect(() => {
    const updateDimensions = () => {
      if (trackRef.current && containerRef.current) {
        const trackWidth = trackRef.current.scrollWidth
        const containerWidth = containerRef.current.clientWidth
        const maxScroll = Math.max(0, trackWidth - containerWidth)
        setMaxTranslatePx(maxScroll)
      }
    }

    updateDimensions()
    const timer = setTimeout(updateDimensions, 200)
    window.addEventListener('resize', updateDimensions)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updateDimensions)
    }
  }, [list])

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return
      const section = sectionRef.current
      const rect = section.getBoundingClientRect()
      const totalScrollable = section.clientHeight - window.innerHeight
      if (totalScrollable <= 0) return

      const currentScroll = -rect.top
      const progress = Math.max(0, Math.min(1, currentScroll / totalScrollable))
      setScrollProgress(progress)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const translateX = scrollProgress * maxTranslatePx
  const totalSectionHeight = maxTranslatePx > 0 ? `${Math.round(maxTranslatePx * 0.32 + window.innerHeight)}px` : '100vh'

  return (
    <div
      ref={sectionRef}
      className="testimonials-horizontal-section position-relative"
      style={{ height: totalSectionHeight, minHeight: totalSectionHeight, background: 'transparent' }}
    >
      {/* Sticky Viewport Container pinned on screen */}
      <div
        className="sticky-top d-flex flex-column justify-content-center overflow-hidden"
        style={{ height: '100vh', top: 0, zIndex: 5 }}
      >
        <div className="container py-4">
          {/* Header at Top (Full Width) */}
          <div className="mb-4 text-start">
            <HomeSectionBadge className="mb-2.5">{eyebrow}</HomeSectionBadge>
            <h2
              className="home-section-title display-5 fw-bold text-white mb-2"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: '-0.02em', lineHeight: '1.15' }}
              data-gsap="textReveal"
              data-gsap-delay="0.08"
            >
              {title}
            </h2>
            {lead ? (
              <p className="text-white-50 lead mb-0" style={{ fontSize: '1.05rem', lineHeight: '1.6', maxWidth: '640px' }}>
                {lead}
              </p>
            ) : null}
          </div>

          {/* Cards Track (Full Width Horizontal Slider) */}
          <div ref={containerRef} className="w-100 overflow-hidden pt-2">
            <div
              ref={trackRef}
              className="d-flex align-items-stretch gap-4"
              style={{
                transform: `translateX(-${translateX}px)`,
                transition: 'transform 0.1s cubic-bezier(0.1, 0.9, 0.2, 1)',
                willChange: 'transform',
              }}
            >
              {list.map((item, i) => {
                const avatarSrc = resolveBlockMediaUrl(item.avatar as never, item.avatarUrl)
                return (
                  <div
                    key={`${item.author}-${i}`}
                    className="rounded-4 p-4 testimonial-quote-card flex-shrink-0"
                    style={{
                      width: 'min(380px, 80vw)',
                      minHeight: '350px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                    data-gsap="cardReveal"
                    data-gsap-delay="0.08"
                    data-gsap-hover="lift"
                  >
                    <div>
                      <span className="text-white fs-2 lh-1 d-block mb-2 testimonial-quote-mark">
                        &ldquo;
                      </span>
                      {item.quoteTitle ? (
                        <h3 className="h6 fw-bold text-white mb-3">
                          {item.quoteTitle}
                        </h3>
                      ) : null}
                      {item.quote ? (
                        <p className="text-white-50 small mb-4">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      ) : null}
                    </div>

                    <div className="d-flex align-items-center gap-3 pt-3 mt-auto border-top border-secondary border-opacity-25">
                      <div
                        className="rounded-circle flex-shrink-0 bg-secondary bg-opacity-25 testimonial-avatar-wrap d-flex align-items-center justify-content-center overflow-hidden"
                        style={{
                          width: avatarSrc?.includes('ford') ? '54px' : '48px',
                          height: avatarSrc?.includes('ford') ? '54px' : '48px',
                        }}
                      >
                        {avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt={item.author || 'Client Logo'}
                            className="w-100 h-100"
                            style={{
                              objectFit: 'contain',
                              padding: avatarSrc.includes('ford') ? '1px' : '6px',
                              transform: avatarSrc.includes('ford') ? 'scale(1.7)' : 'none',
                            }}
                          />
                        ) : null}
                      </div>
                      <span className="fw-bold text-white">
                        {item.author}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
