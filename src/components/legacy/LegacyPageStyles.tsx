'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const EXTRA: { test: (p: string) => boolean; href: string }[] = [
  { test: (p) => p === '/', href: '/legacy/css/page-index-v5.css' },
  { test: (p) => p === '/services', href: '/legacy/css/page-services-v5.css' },
  { test: (p) => p === '/capabilities', href: '/legacy/css/page-services-v5.css' },
  { test: (p) => p.startsWith('/services/'), href: '/legacy/css/servicedel.css' },
  { test: (p) => p.includes('/blogs') || p.includes('/case-studies') || p.includes('/whitepapers'), href: '/legacy/css/insights-common.css' },
  { test: (p) => p === '/databricks', href: '/legacy/css/databricks.css' },
]

export function LegacyPageStyles() {
  const pathname = usePathname() || '/'

  useEffect(() => {
    const links: HTMLLinkElement[] = []
    for (const { test, href } of EXTRA) {
      if (!test(pathname)) continue
      if (document.querySelector(`link[data-legacy-extra="${href}"]`)) continue
      const el = document.createElement('link')
      el.rel = 'stylesheet'
      el.href = href
      el.setAttribute('data-legacy-extra', href)
      document.head.appendChild(el)
      links.push(el)
    }
    return () => {
      for (const el of links) {
        el.remove()
      }
    }
  }, [pathname])

  return null
}
