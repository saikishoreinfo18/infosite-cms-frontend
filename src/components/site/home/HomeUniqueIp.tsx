'use client'

import { useLayoutEffect } from 'react'

import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Point = { point?: string }
type Accelerator = {
  key?: string
  label?: string
  description?: string
  externalHref?: string
  mainImage?: unknown
  mainImageUrl?: string
  sideImage?: unknown
  sideImageUrl?: string
  logoImage?: unknown
  logoImageUrl?: string
  videoUrl?: string
  panelShell?: string
  brandTitle?: string
  brandBadge?: string
  challenges?: Point[]
  capabilities?: Point[]
}

export type HomeUniqueIpProps = {
  title?: string
  lead?: string
  accelerators?: Accelerator[]
}

function IpPointsCard({ title, points }: { title: string; points?: Point[] }) {
  if (!points?.length) return null
  return (
    <div className="col-6">
      <div
        className="card border-0 rounded-4 h-100 p-4 content-card ip-blog-card"
        data-gsap="cardReveal"
        data-gsap-delay="0.08"
        data-gsap-hover="lift"
      >
        <h6 className="text-white fw-bold lh-sm ip-points-title">{title}</h6>
        <ol className="text-white-50 mb-0 ip-points-list">
          {points.map((p, i) => (
            <li key={i}>{p.point}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function IpPanel({ acc, active }: { acc: Accelerator; active: boolean }) {
  const key = acc.key || ''
  const mainSrc = resolveBlockMediaUrl(acc.mainImage as never, acc.mainImageUrl)
  const sideSrc = resolveBlockMediaUrl(acc.sideImage as never, acc.sideImageUrl)
  const logoSrc = resolveBlockMediaUrl(acc.logoImage as never, acc.logoImageUrl)
  const shellClass = acc.panelShell === 'standard' ? 'ip-panel-shell' : 'ip-panel-shell-soft'

  return (
    <article
      id={`ip-panel-${key}`}
      className={`ip-showcase-panel${active ? ' active' : ''}`}
      data-ip={key}
      tabIndex={-1}
      aria-hidden={active ? 'false' : 'true'}
      style={active ? undefined : { display: 'none' }}
    >
      <div className={`p-3 p-lg-4 ${shellClass}`}>
        <div className="row g-4 align-items-stretch ip-panel-row">
          <div className="col-lg-6">
            <div
              className="card border-0 rounded-4 overflow-hidden h-100 position-relative content-card ip-main-card"
              data-gsap="cardReveal"
              data-gsap-delay="0.08"
              data-gsap-hover="lift"
            >
              {mainSrc ? (
                <img
                  src={mainSrc}
                  className="img-fluid w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                  alt={acc.label || ''}
                />
              ) : null}
              <div className="position-absolute top-0 start-0 w-100 h-100 ip-main-overlay" />
              <div className="card-img-overlay d-flex flex-column justify-content-end p-4 p-lg-5 text-white z-2">
                {logoSrc ? (
                  <div className="clair-logo mb-3 d-flex align-items-center" aria-label={acc.label}>
                    <img
                      src={logoSrc}
                      alt={acc.label || ''}
                      style={{ width: '111px', height: '49.5px', objectFit: 'contain' }}
                    />
                  </div>
                ) : acc.brandTitle ? (
                  <div className="mb-3 d-flex align-items-center flex-wrap gap-2">
                    <h3 className="fw-bold mb-0" style={{ fontSize: '2rem', color: '#f8fafc' }}>
                      {acc.brandTitle}
                    </h3>
                    {acc.brandBadge ? (
                      <span className="bg-primary px-2 py-1 rounded fw-bold text-white">{acc.brandBadge}</span>
                    ) : null}
                  </div>
                ) : null}
                {acc.description ? <p className="card-text mb-4 ip-panel-lead">{acc.description}</p> : null}
                {acc.externalHref ? (
                  <a
                    href={acc.externalHref}
                    className="v5-btn-outline v5-btn-sm text-decoration-none align-self-start motion-cta-button"
                    data-gsap="scaleIn"
                    data-gsap-delay="0.1"
                    data-gsap-hover="lift"
                    target={acc.externalHref.startsWith('http') ? '_blank' : undefined}
                    rel={acc.externalHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    Explore Now
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <div className="col-lg-6 d-flex flex-column gap-4">
            <div
              className="card border-0 rounded-4 overflow-hidden position-relative flex-grow-1 content-card ip-side-media-card"
              data-gsap="cardReveal"
              data-gsap-delay="0.08"
              data-gsap-hover="lift"
            >
              {sideSrc ? (
                <img
                  src={sideSrc}
                  className="img-fluid w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                  alt="AI video preview"
                />
              ) : null}
              <div className="position-absolute w-100 h-100 top-0 start-0 ip-media-overlay" />
              {acc.videoUrl ? (
                <div className="position-absolute top-50 start-50 translate-middle z-2">
                  <button
                    type="button"
                    className={`rounded-circle d-flex align-items-center justify-content-center border-0 bg-transparent p-0 js-video-trigger ${acc.panelShell === 'standard' ? 'ip-video-trigger' : 'ip-video-trigger-lg'}`}
                    data-video-url={acc.videoUrl}
                    aria-label={`Play ${acc.label || 'accelerator'} video`}
                  >
                    <i className="bi bi-play-fill fs-3 text-white ms-1" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
            <div className="row g-4 flex-grow-1">
              <IpPointsCard title="Challenges" points={acc.challenges} />
              <IpPointsCard title="Capabilities" points={acc.capabilities} />
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export function HomeUniqueIp({
  title = 'Unique IP & Accelerators',
  lead = 'Driving business transformation with deeper insights and faster time-to-market.',
  accelerators = [],
}: HomeUniqueIpProps) {
  useLayoutEffect(() => {
    window.initUniqueIp?.()
  }, [accelerators])

  if (!accelerators.length) return null

  return (
    <section id="unique-ip" className="position-relative section-corners pt-5">
      <div className="ip-pin-wrapper">
        <div className="container py-4">
          <div className="row section-header-sticky">
            <div className="col-lg-10 text-start">
              <h2 className="home-section-title display-5 mb-3" data-gsap="textReveal" data-gsap-delay="0.08">
                {title}
              </h2>
              {lead ? <p className="home-section-lead text-white-50 mb-0">{lead}</p> : null}
            </div>
          </div>

          <nav className="ip-nav-mobile mb-4" aria-label="IP accelerators">
            {accelerators.map((acc, i) => (
              <button
                key={acc.key}
                type="button"
                className={`ip-nav-btn${i === 0 ? ' active' : ''}`}
                data-ip-target={acc.key}
              >
                {acc.label}
              </button>
            ))}
          </nav>

          <div className="row align-items-start ip-showcase-layout">
            <div className="col-lg-2 col-md-3 d-none d-md-block ip-showcase-nav-col">
              <div className="ip-showcase-sidebar-inner">
                <nav id="ip-showcase-nav-desktop" className="d-flex flex-column" aria-label="IP accelerators">
                  {accelerators.map((acc, i) => (
                    <button
                      key={acc.key}
                      type="button"
                      className={`ip-nav-btn${i === 0 ? ' active mb-3' : ' mb-3'}`}
                      data-ip-target={acc.key}
                    >
                      <span>{acc.label}</span>
                      <i className="bi bi-arrow-right ip-nav-arrow" aria-hidden="true" />
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            <div className="col-lg-9 col-md-9 border-start border-secondary border-opacity-25 ps-md-4 ip-showcase-panel-col">
              <div className="ip-showcase-panels-container">
                {accelerators.map((acc, i) => (
                  <IpPanel key={acc.key} acc={acc} active={i === 0} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

declare global {
  interface Window {
    initUniqueIp?: () => void
  }
}
