'use client'

import Script from 'next/script'

export function BootstrapScripts() {
  return (
    <Script
      src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"
      strategy="afterInteractive"
    />
  )
}
