/**
 * Applies Our Approach v2 (rail + panel + Outcome Snapshot) to all `pages` with slug `capability/*`.
 * Backs up the legacy AI/ML capability layout at `/capability/ai-and-ml-services-v3`.
 *
 * Note: the Payload `services` collection was removed; capability pages live under `pages` only.
 *
 * From repo root `payload-site`: `pnpm exec tsx src/scripts/ensureCapabilityApproachV2Layouts.ts`
 */
import {
  buildCapabilityApproachV2SectionHtml,
} from '@/seed/serviceReferenceContent'

import { getPayloadClient } from './legacyMigrationUtils'

const V1_SLUG = 'capability/ai-and-ml-services'
const V2_SLUG = 'capability/ai-and-ml-services-v2'
const BACKUP_SLUG = 'capability/ai-and-ml-services-v3'

const COPY_FIELDS = [
  'title',
  'pageType',
  'seo',
  'jsonLd',
  'mainContent',
  'layout',
  'dynamicSections',
  'legacySourcePath',
] as const

/** Capability route slug → service reference slug for HTML builders. */
const CAPABILITY_TO_SERVICE: Record<string, string> = {
  'ai-and-ml-services': 'ai-machine-learning',
  'ai-and-ml-services-v2': 'ai-machine-learning',
  'business-intelligence': 'business-intelligence',
  'cloud-migration-services': 'cloud-native-engineering',
  'cloud-native': 'cloud-native-engineering',
  'cognitive-ai': 'ai-machine-learning',
  'cybersecurity': 'cyber-security',
  'data-engineering-analytics': 'data-engineering',
  'embedded-system': 'mobility-services',
  'gcc': 'cloud-native-engineering',
  'generative-ai': 'ai-machine-learning',
  'managed-service-providers': 'cloud-native-engineering',
  'mobility-services': 'mobility-services',
  'quality-engineering': 'quality-engineering',
  'salesforce': 'salesforce-consulting',
  'technical-writing': 'quality-engineering',
  xops: 'cloud-native-engineering',
}

function stripPayloadIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripPayloadIds)
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    const next: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'id') continue
      next[k] = stripPayloadIds(v)
    }
    return next
  }
  return value
}

function pickPageClone(source: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const key of COPY_FIELDS) {
    if (source[key] !== undefined) out[key] = source[key]
  }
  return out
}

function stripLegacyDuplicateBlocksForV2(layout: unknown[]): unknown[] {
  return layout.filter((raw) => {
    const b = raw as { blockType?: string; html?: string; label?: string; blockName?: string }
    if (b.blockType !== 'htmlEmbed') return true
    const html = String(b.html || '')
    const label = String(b.label || b.blockName || '')
    if (html.includes('sd-approach-v2')) return false
    if (label === 'Capability navigator') return false
    if (
      html.includes('sd-case-section') ||
      html.includes('sd-cases-section') ||
      html.includes('Client Success') ||
      label === 'Case studies'
    )
      return false
    if (html.includes('sd-timeline') && html.includes('sd-capabilities')) return false
    return true
  })
}

function serviceSlugForPage(pageSlug: string): string | null {
  if (!pageSlug.startsWith('capability/')) return null
  const routeSlug = pageSlug.slice('capability/'.length)
  return CAPABILITY_TO_SERVICE[routeSlug] ?? null
}

function approachEmbedBlock(approachHtml: string) {
  return {
    blockType: 'htmlEmbed' as const,
    label: 'Our Approach',
    blockName: 'Our Approach',
    html: approachHtml,
    fullBleed: true,
  }
}

function insertApproachEmbed(layout: unknown[], embed: ReturnType<typeof approachEmbedBlock>, afterHero: boolean) {
  if (afterHero) {
    const heroIdx = layout.findIndex((b) => (b as { blockType?: string })?.blockType === 'hero')
    if (heroIdx >= 0) {
      const heroAny = layout[heroIdx] as Record<string, unknown>
      layout[heroIdx] = {
        ...heroAny,
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
        backgroundVideo: null,
        backgroundVideoFile: null,
      }
      const existingApproachIdx = layout.findIndex((raw) => {
        const b = raw as { blockType?: string; html?: string; label?: string; blockName?: string }
        if (b.blockType !== 'htmlEmbed') return false
        const html = String(b.html || '')
        const label = String(b.label || b.blockName || '')
        return html.includes('sd-approach-v2') || label === 'Our Approach'
      })
      if (existingApproachIdx >= 0) {
        layout[existingApproachIdx] = embed
      } else {
        layout.splice(heroIdx + 1, 0, embed)
      }
      return
    }
  }

  const anchorIdx = layout.findIndex((raw) => {
    const b = raw as { blockType?: string; html?: string; label?: string; blockName?: string }
    if (b.blockType !== 'htmlEmbed') return false
    const html = String(b.html || '')
    const label = String(b.label || b.blockName || '')
    return (
      html.includes('sd-metrics-bar') ||
      html.includes('sd-cases-section') ||
      label === 'Impact metrics' ||
      label === 'Case studies'
    )
  })
  if (anchorIdx >= 0) layout.splice(anchorIdx + 1, 0, embed)
  else layout.unshift(embed)
}

/** Capability `pages` — hero block in layout + optional dynamic sections. */
function applyV2ApproachLayout(
  source: Record<string, unknown>,
  approachHtml: string,
): Record<string, unknown> {
  const layout = Array.isArray(source.layout)
    ? stripLegacyDuplicateBlocksForV2([...source.layout])
    : []
  const embed = approachEmbedBlock(approachHtml)
  insertApproachEmbed(layout, embed, true)

  const dynamicSections = {
    ...(typeof source.dynamicSections === 'object' && source.dynamicSections !== null
      ? (source.dynamicSections as Record<string, unknown>)
      : {}),
    clientImpactEnabled: false,
  }

  return {
    layout: stripPayloadIds(layout),
    dynamicSections,
  }
}

async function ensureV3Backup(payload: Awaited<ReturnType<typeof getPayloadClient>>, v1: Record<string, unknown>) {
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: BACKUP_SLUG } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) {
    console.log('Backup already exists:', BACKUP_SLUG)
    return
  }

  const base = pickPageClone(v1)
  const title = String(v1.title || 'AI & ML')
  const data = {
    ...base,
    slug: BACKUP_SLUG,
    title: `${title} (legacy layout)`,
    layout: stripPayloadIds(v1.layout),
    dynamicSections: v1.dynamicSections,
  }

  await payload.create({
    collection: 'pages',
    data: data as never,
  })
  console.log('Created backup page', BACKUP_SLUG)
}

async function main() {
  const payload = await getPayloadClient()

  const v1Res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: V1_SLUG } },
    limit: 1,
    depth: 0,
  })
  const v1 = v1Res.docs[0] as unknown as Record<string, unknown> | undefined
  if (!v1) {
    console.error('Source page not found:', V1_SLUG)
    process.exit(1)
  }

  await ensureV3Backup(payload, v1)

  const pagesRes = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })

  let updated = 0
  let skipped = 0

  const capabilityDocs = (pagesRes.docs as unknown as Record<string, unknown>[]).filter((doc) =>
    String(doc.slug || '').startsWith('capability/'),
  )

  for (const doc of capabilityDocs) {
    const pageSlug = String(doc.slug || '')
    if (pageSlug === BACKUP_SLUG) continue

    const serviceSlug = serviceSlugForPage(pageSlug)
    if (!serviceSlug) {
      console.warn('No service mapping for', pageSlug, '— skipped')
      skipped += 1
      continue
    }

    const routeSlug = pageSlug.slice('capability/'.length)

    const approachHtml = buildCapabilityApproachV2SectionHtml(serviceSlug, {
      capabilityRouteSlug: routeSlug,
    })
    if (!approachHtml) {
      console.warn('No approach HTML for', pageSlug, serviceSlug, '— skipped')
      skipped += 1
      continue
    }

    const { layout, dynamicSections } = applyV2ApproachLayout(doc, approachHtml)
    const base = pickPageClone(doc)
    const data = { ...base, layout, dynamicSections }

    await payload.update({
      collection: 'pages',
      id: doc.id as never,
      data: data as never,
    })
    console.log('Updated', pageSlug, `(${serviceSlug})`)
    updated += 1
  }

  console.log(`Done. Capability pages: ${updated} updated, ${skipped} skipped.`)
  console.log(`Legacy v1 layout preserved at ${BACKUP_SLUG}. Preview v2 URL: ${V2_SLUG}.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
