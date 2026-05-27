'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Mirrors PHP `$body_class` for key routes so legacy CSS applies. */
const PATH_CLASS: Record<string, string> = {
  '/': 'page-index-v5',
  '/services': 'page-services-v5',
  '/capabilities': 'page-services-v5',
  '/blogs': 'insights-page',
  '/case-studies': 'insights-page',
  '/whitepapers': 'insights-page',
  '/about-us': 'page-about-v5',
  '/careers': 'page-careers-v5',
  '/databricks': 'page-databricks',
  '/ip-clair-ai': 'page-ip-clair',
  '/ip-accelerators': 'page-ip-accelerators',
}

function bodyClassForPath(pathname: string): string {
  if (PATH_CLASS[pathname]) return PATH_CLASS[pathname]
  if (pathname.startsWith('/services/')) return 'page-servicedel-v5'
  if (pathname.startsWith('/capability/')) return 'page-servicedel-v5'
  if (pathname.startsWith('/capabilities')) return 'page-services-v5'
  if (pathname.startsWith('/technology/')) return 'page-servicedel-v5'
  if (pathname.startsWith('/aws/services/')) return 'page-servicedel-v5'
  if (pathname.startsWith('/aws/sdp/')) return 'page-servicedel-v5'
  if (pathname.startsWith('/us/detroit/')) return 'page-servicedel-v5'
  if (
    pathname.startsWith('/blogs') ||
    pathname.startsWith('/case-studies') ||
    pathname.startsWith('/whitepapers')
  ) {
    return 'insights-page'
  }
  if (pathname.startsWith('/services')) return 'page-services-v5'
  return ''
}

export function LegacyBodyClass() {
  const pathname = usePathname() || '/'

  useEffect(() => {
    const pageClass = bodyClassForPath(pathname)
    const managed = ['legacy-php', pageClass].filter(Boolean)
    managed.forEach((c) => document.body.classList.add(c))
    return () => {
      managed.forEach((c) => document.body.classList.remove(c))
    }
  }, [pathname])

  return null
}
