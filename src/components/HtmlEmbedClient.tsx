'use client'

import { useEffect, useRef } from 'react'

/**
 * Injects trusted admin HTML. Inline scripts are intentionally not supported —
 * use files under public/legacy/js and load them from the page (see home page).
 */
export function HtmlEmbedClient({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !html) return
    el.innerHTML = html

    // Normalize only inline-background sections from migrated HTML.
    // This avoids touching existing stylesheet-driven section backgrounds.
    const inlineBgSections = Array.from(el.querySelectorAll<HTMLElement>('section[style]')).filter((node) => {
      const style = node.getAttribute('style') || ''
      return /background(?:-color)?\s*:/i.test(style)
    })

    inlineBgSections.forEach((section, idx) => {
      section.classList.add('inline-bg-section', idx % 2 === 0 ? 'inline-bg-odd' : 'inline-bg-even')
      section.style.removeProperty('background')
      section.style.removeProperty('background-color')
    })

    queueMicrotask(() => {
      el.dispatchEvent(new CustomEvent('site-content-ready', { bubbles: true }))
    })
  }, [html])

  return <div ref={ref} className={className} suppressHydrationWarning />
}
