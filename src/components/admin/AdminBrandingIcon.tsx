import React from 'react'

import { publicAssetPath } from '@/lib/publicAssetPath'

/** Collapsed nav / header — favicon from `public/legacy/images/logos`. */
export function AdminBrandingIcon() {
  const src = publicAssetPath('/legacy/images/logos/favicon.ico')
  return (
    <span className="admin-branding-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <img src={src} alt="" width={28} height={28} decoding="async" style={{ display: 'block', borderRadius: 6 }} />
    </span>
  )
}
