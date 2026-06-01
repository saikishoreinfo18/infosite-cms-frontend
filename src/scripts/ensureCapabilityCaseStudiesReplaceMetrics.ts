/**
 * Places legacy case studies (sd-case-card layout) after Our Approach on capability pages.
 * Copies card images into public/legacy/case-studies/ for reliable static serving.
 *
 * From repo root `payload-site`: `pnpm exec tsx src/scripts/ensureCapabilityCaseStudiesReplaceMetrics.ts`
 */
import { buildCapabilityCaseStudiesHtmlBlock } from '@/seed/serviceReferenceContent'

import { getPayloadClient } from './legacyMigrationUtils'

const CAPABILITY_TO_SERVICE: Record<string, string> = {
  'ai-and-ml-services': 'ai-machine-learning',
  'ai-and-ml-services-v2': 'ai-machine-learning',
  'business-intelligence': 'business-intelligence',
  'cloud-migration-services': 'cloud-native-engineering',
  'cloud-native': 'cloud-native-engineering',
  'cognitive-ai': 'ai-machine-learning',
  cybersecurity: 'cyber-security',
  'data-engineering-analytics': 'data-engineering',
  'embedded-system': 'mobility-services',
  gcc: 'cloud-native-engineering',
  'generative-ai': 'ai-machine-learning',
  'managed-service-providers': 'cloud-native-engineering',
  'mobility-services': 'mobility-services',
  'quality-engineering': 'quality-engineering',
  salesforce: 'salesforce-consulting',
  'technical-writing': 'quality-engineering',
  xops: 'cloud-native-engineering',
}

function blockMeta(raw: unknown) {
  const b = raw as { blockType?: string; html?: string; label?: string; blockName?: string }
  return {
    blockType: b.blockType,
    html: String(b.html || ''),
    label: String(b.label || b.blockName || ''),
  }
}

function isMetricsBlock(raw: unknown): boolean {
  const { blockType, html, label } = blockMeta(raw)
  if (blockType !== 'htmlEmbed') return false
  return html.includes('sd-metrics-bar') || label === 'Impact metrics'
}

function isApproachBlock(raw: unknown): boolean {
  const { blockType, html, label } = blockMeta(raw)
  if (blockType !== 'htmlEmbed') return false
  return html.includes('sd-approach-v2') || label === 'Our Approach'
}

function isCaseStudiesBlock(raw: unknown): boolean {
  const { blockType, html, label } = blockMeta(raw)
  if (blockType !== 'htmlEmbed') return false
  return (
    html.includes('sd-cases-section') ||
    html.includes('sd-case-section') ||
    label === 'Case studies' ||
    label === 'Client Success'
  )
}

/** Hero → Our Approach → Case studies → everything else */
function applyCaseStudiesAfterApproach(layout: unknown[], routeSlug: string): { layout: unknown[]; changed: boolean } {
  const caseBlock = buildCapabilityCaseStudiesHtmlBlock(routeSlug)
  if (!caseBlock) return { layout, changed: false }

  const withoutMetricsOrCases = layout.filter((block) => !isMetricsBlock(block) && !isCaseStudiesBlock(block))

  const approachIdx = withoutMetricsOrCases.findIndex(isApproachBlock)
  let insertAt = approachIdx >= 0 ? approachIdx + 1 : -1

  if (insertAt < 0) {
    const heroIdx = withoutMetricsOrCases.findIndex((b) => (b as { blockType?: string })?.blockType === 'hero')
    insertAt = heroIdx >= 0 ? heroIdx + 1 : 0
  }

  const next = [...withoutMetricsOrCases]
  next.splice(insertAt, 0, caseBlock)

  const changed =
    next.length !== layout.length ||
    layout.some((block, idx) => block !== next[idx]) ||
    JSON.stringify(next) !== JSON.stringify(layout)

  return { layout: next, changed: true }
}

async function main() {
  const payload = await getPayloadClient()
  const pagesRes = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })

  let updated = 0
  let skipped = 0

  for (const doc of pagesRes.docs as unknown as Record<string, unknown>[]) {
    const pageSlug = String(doc.slug || '')
    if (!pageSlug.startsWith('capability/')) continue

    const routeSlug = pageSlug.slice('capability/'.length)
    if (!CAPABILITY_TO_SERVICE[routeSlug]) {
      console.warn('No service mapping for', pageSlug, '— skipped')
      skipped += 1
      continue
    }

    const layout = Array.isArray(doc.layout) ? [...doc.layout] : []
    const { layout: nextLayout, changed } = applyCaseStudiesAfterApproach(layout, routeSlug)
    if (!changed) {
      skipped += 1
      continue
    }

    await payload.update({
      collection: 'pages',
      id: doc.id as never,
      data: { layout: nextLayout } as never,
    })

    console.log('Updated', pageSlug)
    updated += 1
  }

  console.log(`Done. ${updated} capability pages updated, ${skipped} skipped.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
