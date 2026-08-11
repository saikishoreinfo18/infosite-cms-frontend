import React from 'react'
import Link from 'next/link'
import { mediaUrl } from './utils'

// "Impact That Matters" — live design's impact-grid: featured card left, two stacked right.
export const ResourcesSection: React.FC<any> = ({ heading, resources }) => {
  const items = (Array.isArray(resources) ? resources : []).filter((r) => typeof r === 'object')
  if (items.length === 0) return null
  const [featured, ...rest] = items

  return (
    <div className="py-5 position-relative impact-section">
      <span className="v5-pill">Resources</span>
      <h2 className="text-white fw-bold mt-3 mb-0" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
        {heading}
      </h2>
      <div className="row g-4 align-items-stretch mt-3 impact-grid">
        <div className="col-md-6 impact-col-left">
          <Link href={featured.link || '#'} className="text-decoration-none d-block h-100">
            <div className="card impact-card h-100 overflow-hidden border-0 shadow-lg">
              {mediaUrl(featured.image) && (
                <img
                  src={mediaUrl(featured.image)}
                  alt=""
                  aria-hidden
                  className="impact-img impact-img-main border-0 w-100 object-fit-cover"
                  style={{ minHeight: 320 }}
                  loading="lazy"
                />
              )}
              <div className="card-body p-4">
                <span className="badge rounded-pill bg-light text-dark mb-2">
                  {featured.resourceType || 'Case Study'}
                </span>
                <h3 className="text-white fw-bold fs-4">{featured.title}</h3>
                {featured.description && <p className="text-white-50 mb-2">{featured.description}</p>}
                <span className="fw-semibold" style={{ color: '#3B96FF' }}>
                  Explore the Impact <i className="bi bi-arrow-right" aria-hidden />
                </span>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 d-flex flex-column gap-4 impact-col-right">
          {rest.map((item: any, i: number) => (
            <Link key={i} href={item.link || '#'} className="text-decoration-none d-block flex-grow-1">
              <div className="card impact-card overflow-hidden border-0 shadow-lg h-100">
                <div className="row g-0 h-100">
                  {mediaUrl(item.image) && (
                    <div className="col-5">
                      <img
                        src={mediaUrl(item.image)}
                        alt=""
                        aria-hidden
                        className={`impact-img impact-img-small impact-img-small-${i + 1} w-100 h-100 object-fit-cover`}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="col-7">
                    <div className="card-body p-4">
                      <span className="badge rounded-pill bg-light text-dark mb-2">
                        {item.resourceType || 'Blog'}
                      </span>
                      <h3 className="text-white fw-bold fs-5">{item.title}</h3>
                      {item.description && (
                        <p className="text-white-50 small mb-2 d-none d-lg-block">
                          {item.description.length > 90 ? `${item.description.slice(0, 90)}…` : item.description}
                        </p>
                      )}
                      <span className="fw-semibold small" style={{ color: '#3B96FF' }}>
                        Keep Reading <i className="bi bi-arrow-right" aria-hidden />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
