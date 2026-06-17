'use client'

import { useLayoutEffect, useRef } from 'react'

function normalizeInlineBgSections(root: HTMLElement) {
  const inlineBgSections = Array.from(root.querySelectorAll<HTMLElement>('section[style]')).filter((node) => {
    const style = node.getAttribute('style') || ''
    return /background(?:-color)?\s*:/i.test(style)
  })

  inlineBgSections.forEach((section, idx) => {
    section.classList.add('inline-bg-section', idx % 2 === 0 ? 'inline-bg-odd' : 'inline-bg-even')
    section.style.removeProperty('background')
    section.style.removeProperty('background-color')
  })
}

/**
 * Injects trusted admin HTML. Renders on the server for first paint; useLayoutEffect only
 * normalizes migrated inline backgrounds before the browser paints.
 */
export function HtmlEmbedClient({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !html) return
    normalizeInlineBgSections(el)
    queueMicrotask(() => {
      el.dispatchEvent(new CustomEvent('site-content-ready', { bubbles: true }))
    })
  }, [html])

  if (!html) {
    return <div ref={ref} className={className} suppressHydrationWarning />
  }

  return (
    <div
      ref={ref}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
      suppressHydrationWarning
    />
  )
}
