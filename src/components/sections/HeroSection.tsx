import React from 'react'
import Link from 'next/link'
import { mediaUrl, mediaAlt } from './utils'

// Ported from the live homepage hero (htmlEmbed #0) — same classes, CMS-driven data.
export const HeroSection: React.FC<any> = ({
  heading,
  subheading,
  backgroundVideo,
  trustedLogos,
  buttonText,
  buttonLink,
  showTrustedLogos,
}) => {
  const videoSrc = mediaUrl(backgroundVideo)
  const logos = Array.isArray(trustedLogos) ? trustedLogos.filter((l) => typeof l === 'object') : []

  return (
    <>
      <section className="hero-banner-new" id="hero">
        <div className="hero-video-bg">
          {videoSrc && (
            <video autoPlay muted loop playsInline preload="auto">
              <source src={videoSrc} type="video/mp4" />
            </video>
          )}
        </div>
        <div className="hero-overlay-gradient" />

        <div className="container hero-content-container">
          <div className="row align-items-center g-4">
            <div className="col-lg-9 col-md-10">
              <h1 className="hero-title-main mb-0">
                {heading}{' '}
                <br className="d-none d-md-block" />
                <span className="hero-title-accent">{subheading}</span>
              </h1>
              {buttonText && (
                <div className="mt-4">
                  <Link href={buttonLink || '/contact'} className="v5-btn-outline text-decoration-none">
                    {buttonText}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {showTrustedLogos && logos.length > 0 && (
          <div className="hero-trusted-by">
            <div className="container px-0">
              <p className="trusted-text px-4 px-md-5 mb-0">Trusted by</p>
              <div className="trusted-scroll-container">
                <div className="trusted-logos-track py-3">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="trusted-logo-group" aria-hidden={dup === 1}>
                      {logos.map((client: any, i: number) => {
                        const src = mediaUrl(client.logo)
                        return src ? (
                          <img
                            key={`${dup}-${i}`}
                            src={src}
                            alt={dup === 0 ? mediaAlt(client.logo, client.name) : ''}
                            className="trusted-logo-item img-fluid"
                            loading="lazy"
                          />
                        ) : null
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
