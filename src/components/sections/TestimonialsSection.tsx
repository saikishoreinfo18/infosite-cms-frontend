import React from 'react'

export const TestimonialsSection: React.FC<any> = ({ heading, testimonials }) => {
  const items = (Array.isArray(testimonials) ? testimonials : []).filter((x) => typeof x === 'object')
  if (items.length === 0) return null

  return (
    <div className="py-5 testimonials-section">
      <span className="v5-pill">Testimonials</span>
      <h2 className="text-white fw-bold mt-3 mb-4" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
        {heading}
      </h2>
      <ul className="testimonials-css-track list-unstyled mb-0" aria-label="Client testimonials">
        {items.map((t: any, i: number) => (
          <li key={i} className="testimonial-css-slide">
            <div className="rounded-4 p-4 testimonial-quote-card h-100">
              <span aria-hidden className="fs-1 fw-bold lh-1" style={{ color: '#3B96FF' }}>
                &ldquo;
              </span>
              <h3 className="text-white fw-bold fs-5 mt-1">{t.title}</h3>
              <blockquote className="text-white-50 mb-3" style={{ fontSize: '0.925rem', lineHeight: 1.65 }}>
                {t.quote}
              </blockquote>
              {t.clientName && (
                <p className="text-uppercase fw-bold small mb-0" style={{ letterSpacing: '0.08em', color: 'rgba(255,255,255,0.45)' }}>
                  {t.clientName}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
