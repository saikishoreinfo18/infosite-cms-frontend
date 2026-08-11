'use client'

import React, { useState } from 'react'
import Link from 'next/link'

type Item = {
  title: string
  description?: string
  image?: string
  ctaText?: string
  ctaLink?: string
}

export const AcceleratorTabs = ({ items }: { items: Item[] }) => {
  const [active, setActive] = useState(0)
  const current = items[active]

  return (
    <div className="row g-4 g-lg-5">
      <div className="col-lg-3">
        <div role="tablist" aria-label="Accelerators" className="d-flex flex-lg-column gap-3">
          {items.map((item, i) => (
            <button
              key={item.title}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`accel-tab-btn${i === active ? ' active' : ''}`}
            >
              {item.title}
              <i className="bi bi-arrow-right accel-arrow" aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <div className="col-lg-9">
        <div role="tabpanel" className="accel-panel overflow-hidden">
          <div className="row g-0">
            {current.image && (
              <div className="col-md-6">
                <img
                  src={current.image}
                  alt={current.title}
                  className="w-100 h-100 object-fit-cover"
                  style={{ minHeight: 280 }}
                />
              </div>
            )}
            <div className="col-md-6 d-flex flex-column justify-content-center gap-3 p-4 p-lg-5">
              <h3 className="text-white fw-bold fs-3 mb-0">{current.title}</h3>
              {current.description && <p className="text-white-50 mb-0">{current.description}</p>}
              {current.ctaText && (
                <Link
                  href={current.ctaLink || '#'}
                  className="v5-btn-outline text-decoration-none align-self-start mt-2"
                >
                  {current.ctaText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
