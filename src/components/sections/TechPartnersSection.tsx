import React from 'react'
import Link from 'next/link'
import { mediaUrl, mediaAlt } from './utils'

export const TechPartnersSection: React.FC<any> = ({ heading, partners }) => {
  const items = (Array.isArray(partners) ? partners : []).filter((p) => typeof p === 'object')
  if (items.length === 0) return null

  return (
    <div className="py-5 position-relative partner_block">
      <div className="row g-5 align-items-center">
        <div className="col-lg-5 join-team-left">
          <span className="v5-pill">Tech Partners</span>
          <h2 className="text-white fw-bold mt-3" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
            {heading}
          </h2>
          <p className="text-white-50 mb-4">Build, innovate, and scale with confidence in the cloud.</p>
          <Link href="/contact" className="v5-btn-outline text-decoration-none">
            Get Started
          </Link>
        </div>
        <div className="col-lg-7">
          <div className="row row-cols-2 row-cols-sm-4 g-3">
            {items.map((p: any, i: number) => {
              const src = mediaUrl(p.logo)
              return (
                <div key={i} className="col">
                  <div className="partner-box partner-logo-card d-flex align-items-center justify-content-center p-3 h-100 rounded-3">
                    {src && (
                      <img src={src} alt={mediaAlt(p.logo, p.name)} loading="lazy" className="img-fluid" style={{ maxHeight: 44 }} />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
