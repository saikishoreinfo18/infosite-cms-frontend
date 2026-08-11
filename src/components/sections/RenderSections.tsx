import React from 'react'
import { HeroSection } from './HeroSection'
import { AcceleratorsSection } from './AcceleratorsSection'
import { ResourcesSection } from './ResourcesSection'
import { TechPartnersSection } from './TechPartnersSection'
import { IndustriesSection } from './IndustriesSection'
import { InsightsSection } from './InsightsSection'
import { TestimonialsSection } from './TestimonialsSection'
import { CareersSection } from './CareersSection'
import { ContactSection } from './ContactSection'

const map: Record<string, React.FC<any>> = {
  heroSection: HeroSection,
  acceleratorsSection: AcceleratorsSection,
  resourcesSection: ResourcesSection,
  techPartnersSection: TechPartnersSection,
  industriesSection: IndustriesSection,
  insightsSection: InsightsSection,
  testimonialsSection: TestimonialsSection,
  careersSection: CareersSection,
  contactSection: ContactSection,
}

// Sections rendered inside the live design's glass container (htmlEmbed #3's wrapper).
const GLASS_WRAPPED = new Set([
  'resourcesSection',
  'techPartnersSection',
  'industriesSection',
  'insightsSection',
  'testimonialsSection',
  'careersSection',
])

export const RenderSections: React.FC<{ layout: any[] }> = ({ layout }) => {
  const nodes: React.ReactNode[] = []
  let glassBuffer: React.ReactNode[] = []

  const flushGlass = (key: string) => {
    if (glassBuffer.length > 0) {
      nodes.push(
        <div key={key} className="sections-glass-wrap container my-4 mb-6 rounded-4 overflow-hidden p-3 p-md-5">
          {glassBuffer}
        </div>,
      )
      glassBuffer = []
    }
  }

  layout.forEach((block, i) => {
    const Component = map[block?.blockType]
    if (!Component) return
    const el = <Component key={`${block.blockType}-${i}`} {...block} />
    if (GLASS_WRAPPED.has(block.blockType)) {
      glassBuffer.push(el)
    } else {
      flushGlass(`glass-${i}`)
      nodes.push(el)
    }
  })
  flushGlass('glass-end')

  return <>{nodes}</>
}
