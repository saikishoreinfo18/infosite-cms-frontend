import React from 'react'
import Link from 'next/link'
import { mediaUrl } from './utils'

export const InsightsSection: React.FC<any> = ({ heading, insights }) => {
  const items = (Array.isArray(insights) ? insights : []).filter((x) => typeof x === 'object')
  if (items.length === 0) return null

  return (
    <div className="py-5 position-relative">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="v5-pill">Insights</span>
          <h2 className="text-white fw-bold mt-3 mb-2" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
            {heading}
          </h2>
          <p className="text-white-50 mb-0">Explore our expert insights on AI, Cloud, and Digital Transformation</p>
        </div>
        <Link href="/blogs" className="fw-semibold text-decoration-none" style={{ color: '#3B96FF' }}>
          Keep Reading <i className="bi bi-arrow-right" aria-hidden />
        </Link>
      </div>
      <div className="row g-4">
        {items.map((ins: any, i: number) => {
          const img = mediaUrl(ins.image)
          return (
            <div key={i} className="col-md-6">
              <Link href={ins.link || '/blogs'} className="text-decoration-none d-block h-100">
                <div className="card impact-card overflow-hidden border-0 shadow-lg h-100">
                  {img && (
                    <img src={img} alt="" aria-hidden loading="lazy" className="w-100 object-fit-cover" style={{ height: 240 }} />
                  )}
                  <div className="card-body p-4">
                    {ins.category && (
                      <span className="badge rounded-pill bg-light text-dark mb-2">{ins.category}</span>
                    )}
                    <h3 className="text-white fw-bold fs-5">{ins.title}</h3>
                    {ins.excerpt && <p className="text-white-50 small mb-0">{ins.excerpt}</p>}
                  </div>
                </div>
              </Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}
