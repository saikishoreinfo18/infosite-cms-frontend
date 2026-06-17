'use client'

import { useLayoutEffect } from 'react'

declare global {
  interface Window {
    initUniqueIp?: () => void
  }
}

/** Re-bind Unique IP tabs after homepage CMS HTML hydrates (script may have run on stale DOM). */
export function HomeUniqueIpBridge() {
  useLayoutEffect(() => {
    window.initUniqueIp?.()
  }, [])

  return null
}
