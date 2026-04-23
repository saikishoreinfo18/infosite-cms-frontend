import type { ReactNode } from 'react'

import { LegacyBodyClass } from '@/components/legacy/LegacyBodyClass'
import { LegacyPageStyles } from '@/components/legacy/LegacyPageStyles'

export default function SiteTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <LegacyBodyClass />
      <LegacyPageStyles />
      {children}
    </>
  )
}
