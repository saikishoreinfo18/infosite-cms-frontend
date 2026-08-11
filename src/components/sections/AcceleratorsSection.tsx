import React from 'react'
import { AcceleratorTabs } from './AcceleratorTabs'
import { mediaUrl } from './utils'

export const AcceleratorsSection: React.FC<any> = ({ heading, subheading, accelerators }) => {
  const items = (Array.isArray(accelerators) ? accelerators : [])
    .filter((a) => typeof a === 'object')
    .map((a: any) => ({
      title: a.title,
      description: a.description,
      image: mediaUrl(a.thumbnail),
      ctaText: a.ctaText,
      ctaLink: a.ctaLink,
    }))
  if (items.length === 0) return null

  return (
    <section id="unique-ip" className="position-relative section-corners pt-5">
      <div className="container py-5">
        <h2 className="text-white fw-bold mb-3" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
          {heading}
        </h2>
        {subheading && (
          <p className="text-white-50 mb-5" style={{ maxWidth: 640 }}>
            {subheading}
          </p>
        )}
        <AcceleratorTabs items={items} />
      </div>
    </section>
  )
}
