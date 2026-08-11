import React from 'react'
import { ContactForm } from './ContactForm'

export const ContactSection: React.FC<any> = ({ heading, formTitle, locations }) => {
  const hubs = (Array.isArray(locations) ? locations : []).filter((x) => typeof x === 'object')

  return (
    <section id="contact" className="py-5 position-relative" style={{ background: '#03060c', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-6">
            <span className="v5-pill">{formTitle || 'Get in touch'}</span>
            <h2 className="text-white fw-bold mt-3" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
              {heading}
            </h2>
            <p className="text-white-50 mb-4" style={{ maxWidth: 460 }}>
              Ready to accelerate your digital transformation? Our experts are here to help you navigate the future.
            </p>
            {hubs.length > 0 && (
              <>
                <h3 className="text-white fw-bold fs-6 text-uppercase mb-3" style={{ letterSpacing: '0.08em' }}>
                  Global Hubs
                </h3>
                <div className="row row-cols-2 g-3">
                  {hubs.map((loc: any, i: number) => (
                    <div key={i} className="col">
                      <span className="text-white">{loc.city}</span>
                      {loc.isHeadquarters && (
                        <span className="v5-pill ms-2" style={{ fontSize: 10, padding: '2px 10px' }}>
                          HQ
                        </span>
                      )}
                      <span className="d-block text-white-50 small">{loc.country}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="col-lg-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
