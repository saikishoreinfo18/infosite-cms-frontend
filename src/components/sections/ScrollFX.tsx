'use client'

import { useEffect } from 'react'

// Auto-attaches scroll-reveal animation to section headings and cards —
// centralised so section components stay presentation-only.
const TARGETS = [
  '.v5-pill',
  '.impact-section h2',
  '.partner_block h2',
  '.industries-section h2',
  '.testimonials-section h2',
  '#unique-ip h2',
  '.impact-card',
  '.partner-logo-card',
  '.testimonial-css-slide',
  '.industries-section .col > div',
  '.accel-panel',
]

export const ScrollFX = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const els = document.querySelectorAll<HTMLElement>(TARGETS.join(','))
    const groups = new Map<Element | null, number>()
    els.forEach((el) => {
      el.classList.add('fx-reveal')
      // Stagger siblings within the same parent
      const parent = el.parentElement
      const idx = groups.get(parent) ?? 0
      groups.set(parent, idx + 1)
      el.style.setProperty('--fx-delay', `${Math.min(idx * 0.08, 0.4)}s`)
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fx-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return null
}
