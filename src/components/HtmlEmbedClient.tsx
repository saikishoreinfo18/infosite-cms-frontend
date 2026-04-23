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
  }, [html])

  return <div ref={ref} className={className} suppressHydrationWarning />
}
