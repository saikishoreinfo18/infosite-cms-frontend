'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Remove homepage video modal when client-navigating away (home-unique-ip.js may have moved it to body). */
export function HomeVideoModalGuard() {
  const pathname = usePathname()

  useEffect(() => {
    if (pathname === '/') return
    const modal = document.getElementById('homeVideoModal')
    if (!modal) return
    modal.classList.remove('is-open')
    modal.setAttribute('aria-hidden', 'true')
    document.getElementById('homeVideoFrame')?.setAttribute('src', '')
    document.body.style.overflow = ''
    modal.remove()
  }, [pathname])

  return null
}
