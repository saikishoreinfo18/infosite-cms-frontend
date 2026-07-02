'use client'

import { publicMediaUrl } from '@/lib/publicAssetPath'

export type AiSearchStripVariant = 'home' | 'inner'

export type AiSearchStripProps = {
  heading?: string
  placeholder?: string
  /** home = white heading on gradient (index); inner = dark heading on white strip (capability pages). */
  variant?: AiSearchStripVariant
}

function renderHeading(heading: string) {
  return heading.split(/\n/).map((line, i) => (
    <span key={i}>
      {i > 0 ? <br /> : null}
      {line}
    </span>
  ))
}

export function AiSearchStrip({
  heading = 'Have tech questions?\nOur AI answer engine can help',
  placeholder = 'Please ask a question or initiate a search',
  variant = 'inner',
}: AiSearchStripProps) {
  const isHome = variant === 'home'

  return (
    <section
      className="figma-search-strip py-5 position-relative z-3"
      style={isHome ? undefined : { backgroundColor: '#ffffff' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={publicMediaUrl('/legacy/images/bg-gradient.svg')}
        alt=""
        className="figma-search-strip-bg"
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="container py-4 py-md-5 text-center position-relative figma-search-inner">
        <h2
          className={`fw-normal mb-4 px-2 figma-search-heading ${isHome ? 'text-white' : 'text-dark'}`}
          data-gsap="textReveal"
          data-gsap-delay="0.08"
        >
          {renderHeading(heading)}
        </h2>
        <form
          className={`figma-ai-search-input-wrap d-flex align-items-center${isHome ? '' : ' mx-auto'}`}
          style={isHome ? undefined : { maxWidth: 720 }}
          data-gsap={isHome ? undefined : 'scaleIn'}
          data-gsap-delay={isHome ? undefined : '0.16'}
          role="search"
          action="#"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="figma-search-icon-wrap d-flex align-items-center justify-content-center flex-shrink-0 me-2">
            <div
              className="position-relative d-flex align-items-center justify-content-center figma-gear-stack"
              style={isHome ? undefined : { width: 32, height: 32 }}
            >
              <i
                className={`bi bi-gear-fill position-absolute figma-gear-icon${isHome ? '' : ' text-secondary'}`}
                style={isHome ? undefined : { fontSize: 32 }}
                aria-hidden="true"
              />
              <i
                className={`bi bi-cloud-fill position-absolute z-1 figma-cloud-icon${isHome ? '' : ' text-primary'}`}
                style={isHome ? undefined : { fontSize: '0.72rem', marginTop: 1 }}
                aria-hidden="true"
              />
            </div>
          </div>
          <input
            type="text"
            name={isHome ? undefined : 'prompt'}
            className="form-control border-0 shadow-none py-2 flex-grow-1 rounded-0 figma-search-field"
            placeholder={placeholder}
            readOnly={isHome}
            aria-label={isHome ? placeholder : 'AI search'}
            autoComplete={isHome ? undefined : 'off'}
          />
          <div className="d-flex align-items-center px-2">
            <div className="vr figma-search-vr" />
          </div>
          <button
            type="submit"
            className="btn d-flex align-items-center justify-content-center flex-shrink-0 me-1 figma-search-btn"
            aria-label="Search"
          >
            <i className="bi bi-search figma-search-icon-mag" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  )
}
