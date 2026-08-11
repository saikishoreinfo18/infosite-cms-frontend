import React from 'react'
import Link from 'next/link'

export const CareersSection: React.FC<any> = ({ heading, description, buttonText, buttonLink }) => (
  <div className="py-5 position-relative">
    <div
      className="rounded-4 p-5 text-center position-relative overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)' }}
    >
      <div
        aria-hidden
        className="position-absolute top-0 start-50 translate-middle-x rounded-circle"
        style={{ width: 480, height: 220, background: 'rgba(59,150,255,0.18)', filter: 'blur(80px)' }}
      />
      <span className="v5-pill position-relative">Join Our Team</span>
      <h2 className="text-white fw-bold mt-3 position-relative" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
        {heading}
      </h2>
      {description && (
        <p className="text-white-50 mx-auto position-relative mb-4" style={{ maxWidth: 620 }}>
          {description}
        </p>
      )}
      {buttonText && (
        <Link href={buttonLink || '/careers'} className="v5-btn-outline text-decoration-none position-relative">
          {buttonText}
        </Link>
      )}
    </div>
  </div>
)
