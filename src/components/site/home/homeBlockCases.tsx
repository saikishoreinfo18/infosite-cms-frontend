'use client'

import type { ReactNode } from 'react'

import { HtmlEmbedClient } from '@/components/HtmlEmbedClient'
import { AiSearchStrip } from '@/components/site/AiSearchStrip'
import { getHtmlEmbedMarkup } from '@/lib/blockHtml'

import { HomeHero } from './HomeHero'
import { HomeImpactResources } from './HomeImpactResources'
import { HomeIndustriesShowcase } from './HomeIndustriesShowcase'
import { HomeInsightsStrip } from './HomeInsightsStrip'
import { HomeJoinTeam } from './HomeJoinTeam'
import { HomePartnerShowcase } from './HomePartnerShowcase'
import { HomeTestimonials } from './HomeTestimonials'
import { HomeUniqueIp } from './HomeUniqueIp'

type Block = Record<string, unknown> & { blockType?: string; id?: string | null }

export function homeBlockKey(block: Block, index: number): string {
  return String(block.id || `${block.blockType || 'block'}-${index}`)
}

export function isHomeAiSearchBlockType(blockType: string | undefined): boolean {
  return blockType === 'homeAiSearch' || blockType === 'aiSearchStrip'
}

/** Home-only block types — each maps to a dedicated Figma index component (not sd-* page blocks). */
export function renderHomeBlockCase(block: Block, index: number): ReactNode {
  const b = block as Record<string, unknown>
  const key = homeBlockKey(block, index)

  switch (block.blockType) {
    case 'homeHero':
      return (
        <HomeHero
          key={key}
          title={b.title as string}
          titleAccent={b.titleAccent as string}
          backgroundVideo={b.backgroundVideo}
          backgroundVideoUrl={b.backgroundVideoUrl as string}
          trustedByEyebrow={b.trustedByEyebrow as string}
          logos={b.logos as never}
        />
      )
    case 'homeAiSearch':
      return (
        <AiSearchStrip
          key={key}
          variant="home"
          heading={b.heading as string}
          placeholder={b.placeholder as string}
        />
      )
    case 'homeUniqueIp':
      return (
        <HomeUniqueIp
          key={key}
          title={b.title as string}
          lead={b.lead as string}
          accelerators={b.accelerators as never}
        />
      )
    case 'homeImpactResources':
      return (
        <HomeImpactResources
          key={key}
          eyebrow={b.eyebrow as string}
          title={b.title as string}
          featuredCard={b.featuredCard as never}
          blogCard={b.blogCard as never}
          useCaseCard={b.useCaseCard as never}
          whitepaperCard={b.whitepaperCard as never}
        />
      )
    case 'homePartnerShowcase':
      return (
        <HomePartnerShowcase
          key={key}
          title={b.title as string}
          lead={b.lead as string}
          ctaLabel={b.ctaLabel as string}
          ctaHref={b.ctaHref as string}
          logos={b.logos as never}
        />
      )
    case 'homeIndustriesShowcase':
      return (
        <HomeIndustriesShowcase
          key={key}
          title={b.title as string}
          lead={b.lead as string}
          industries={b.industries as never}
        />
      )
    case 'homeInsightsStrip':
      return (
        <HomeInsightsStrip
          key={key}
          eyebrow={b.eyebrow as string}
          title={b.title as string}
          lead={b.lead as string}
          featured={b.featured as never}
          sideCards={b.sideCards as never}
        />
      )
    case 'homeTestimonials':
      return (
        <HomeTestimonials
          key={key}
          eyebrow={b.eyebrow as string}
          title={b.title as string}
          lead={b.lead as string}
          items={b.items as never}
        />
      )
    case 'homeJoinTeam':
      return (
        <HomeJoinTeam
          key={key}
          eyebrow={b.eyebrow as string}
          title={b.title as string}
          titleHighlight={b.titleHighlight as string}
          body={b.body as string}
          ctaLabel={b.ctaLabel as string}
          ctaHref={b.ctaHref as string}
          stats={b.stats as never}
        />
      )
    case 'htmlEmbed':
      return (
        <div
          key={key}
          className={block.fullBleed === false ? 'container py-2' : 'html-embed-fullbleed'}
        >
          <HtmlEmbedClient html={getHtmlEmbedMarkup(block.html)} className="html-embed-root" />
        </div>
      )
    default:
      return null
  }
}
