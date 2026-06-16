'use client'

import { bodyClassForPath } from '@/lib/bodyPageClass'
import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'

export function LegacyBodyClass() {
  const pathname = usePathname() || '/'

  useLayoutEffect(() => {
    const pageClass = bodyClassForPath(pathname)
    if (!pageClass) return undefined
    document.body.classList.add(pageClass)
    return () => {
      document.body.classList.remove(pageClass)
    }
  }, [pathname])

  return null
}
