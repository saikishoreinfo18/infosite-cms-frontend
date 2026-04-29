import React from 'react'

import { publicAssetPath } from '@/lib/publicAssetPath'

/** Login / verify screens — dark wordmark for Payload’s light login chrome. */
export function AdminBrandingLogo() {
  const src = publicAssetPath('/legacy/images/logos/info-services-logo-dark.svg')
  return (
    <span className="admin-branding-logo" style={{ display: 'block', lineHeight: 0 }}>
      <img
        src={src}
        alt="Info Services"
        width={260}
        height={56}
        decoding="async"
        style={{
          maxWidth: 'min(260px, 88vw)',
          height: 'auto',
          width: '100%',
          display: 'block',
        }}
      />
    </span>
  )
}
