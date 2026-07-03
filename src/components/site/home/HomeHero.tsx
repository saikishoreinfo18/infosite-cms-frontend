'use client'

import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Logo = { image?: unknown; imageUrl?: string; alt?: string }

export type HomeHeroProps = {
  title?: string
  titleAccent?: string
  backgroundVideo?: unknown
  backgroundVideoUrl?: string
  trustedByEyebrow?: string
  logos?: Logo[]
}

export function HomeHero({
  title = 'Engineering Intelligent Products, Solutions & Business Outcomes with',
  titleAccent = 'AI, Cloud & Enterprise Platforms',
  backgroundVideo,
  backgroundVideoUrl = '/legacy/images/media/Banner1.mp4',
  trustedByEyebrow = 'Trusted by',
  logos = [],
}: HomeHeroProps) {
  const videoSrc = resolveBlockMediaUrl(backgroundVideo as never, backgroundVideoUrl)
  const trackLogos = logos.length ? [...logos, ...logos] : logos

  return (
    <section className="hero-banner-new" id="hero">
      <div className="hero-video-bg">
        {videoSrc ? (
          <video autoPlay muted loop playsInline preload="auto">
            <source src={videoSrc} type="video/mp4" />
          </video>
        ) : null}
      </div>
      <div className="hero-overlay-gradient" />
      <div className="container hero-content-container">
        <div className="row align-items-center g-4">
          <div className="col-lg-9 col-md-10">
            <h1 className="hero-title-main mb-0" data-gsap="textReveal" data-gsap-delay="0.08">
              {title}
              <br className="d-none d-md-block" />
              <span className="hero-title-accent">{titleAccent}</span>
            </h1>
          </div>
        </div>
      </div>
      {trackLogos.length ? (
        <div className="hero-trusted-by">
          <div className="container px-0">
            <p className="trusted-text px-4 px-md-5 mb-0" data-gsap="fadeIn" data-gsap-delay="0.12">
              {trustedByEyebrow}
            </p>
            <div className="trusted-scroll-container">
              <div className="trusted-logos-track py-3">
                {trackLogos.map((logo, i) => {
                  const src = resolveBlockMediaUrl(logo.image as never, logo.imageUrl)
                  if (!src) return null
                  return (
                    <img
                      key={`${logo.alt}-${i}`}
                      src={src}
                      alt={logo.alt || ''}
                      className="trusted-logo-item img-fluid d-block w-auto h-auto"
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
