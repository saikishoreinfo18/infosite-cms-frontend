import type { Metadata } from 'next'

import { LayoutComponentsShowcase } from '@/components/site/LayoutComponentsShowcase'

export const metadata: Metadata = {
  title: 'Layout Components — CMS Block Catalog',
  description:
    'Preview and documentation for Payload layout blocks used on Pages and the Home Page global.',
  robots: { index: false, follow: false },
}

export default function LayoutComponentsPage() {
  return <LayoutComponentsShowcase />
}
