import React from 'react'
import { mediaUrl } from './utils'

export const IndustriesSection: React.FC<any> = ({ heading, industries }) => {
  const items = (Array.isArray(industries) ? industries : []).filter((x) => typeof x === 'object')
  if (items.length === 0) return null

  return (
    <div className="py-5 industrues_block industries-section px-0">
      <div className="row g-5">
        <div className="col-lg-5 text-start industries-sticky-title" style={{ position: 'sticky', top: 96, alignSelf: 'flex-start' }}>
          <span className="v5-pill">Industries</span>
          <h2 className="text-white fw-bold mt-3" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
            {heading}
          </h2>
          <p className="text-white-50">
            Delivering AI-driven solutions across industries to optimize operations, reduce risks, and unlock
            real-time decision intelligence.
          </p>
        </div>
        <div className="col-lg-7">
          <div className="row row-cols-1 row-cols-sm-2 g-4">
            {items.map((ind: any, i: number) => {
              const icon = mediaUrl(ind.image)
              return (
                <div key={i} className="col">
                  <div className="p-4 rounded-4 h-100" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {icon && <img src={icon} alt="" aria-hidden loading="lazy" style={{ height: 44, width: 44, objectFit: 'contain' }} />}
                    <h3 className="text-white fw-bold fs-5 mt-3">{ind.name}</h3>
                    {ind.description && <p className="text-white-50 small mb-0">{ind.description}</p>}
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
