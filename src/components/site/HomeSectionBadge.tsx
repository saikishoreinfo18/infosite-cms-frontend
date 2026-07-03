import type { ReactNode } from 'react'

/** Figma home index eyebrow pill — shared across home-only sections. */
export function HomeSectionBadge({ children, className = 'mb-3' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`badge rounded-pill px-3 py-2 fw-medium bg-transparent ${className}`}
      style={{ letterSpacing: '0.5px', border: '1px solid #3B96FF', color: '#3B96FF' }}
    >
      {children}
    </span>
  )
}
