/**
 * Copies case study cover images from LEGACY_SITE_ROOT into public/legacy/case-studies
 * and normalizes caseStudies.legacyImageUrl for local serving.
 *
 * Run: pnpm exec tsx src/scripts/syncCaseStudyCoverAssets.ts
 */
import fs from 'node:fs'
import path from 'node:path'

import { getPayloadClient } from './legacyMigrationUtils'
import { publishLegacyAssetToPublicDir } from '@/lib/legacyAssetUrl.server'

const PUBLIC_CASE_DIR = path.join(process.cwd(), 'public', 'legacy', 'case-studies')

function normalizeLegacyPath(raw: string, slug: string): string | null {
  const trimmed = String(raw || '').trim()
  if (!trimmed) return null
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  if (trimmed.startsWith('/legacy/case-studies/')) return trimmed

  const published = publishLegacyAssetToPublicDir({
    slug,
    assetPath: trimmed,
    publicSubdir: 'case-studies',
  })
  if (published && published !== '/legacy/images/placeholders/mega-card-placeholder.svg') return published

  return `/legacy/case-studies/${slug}${path.extname(trimmed) || '.jpg'}`
}

async function run() {
  if (!fs.existsSync(PUBLIC_CASE_DIR)) fs.mkdirSync(PUBLIC_CASE_DIR, { recursive: true })

  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'caseStudies',
    limit: 500,
    depth: 0,
  })

  let updated = 0
  for (const doc of res.docs as Array<{ id: string | number; slug?: string; legacyImageUrl?: string }>) {
    const slug = String(doc.slug || '').trim()
    if (!slug) continue

    const legacy = String(doc.legacyImageUrl || '').trim()
    const next = normalizeLegacyPath(legacy, slug)
    if (!next || next === legacy) continue

    await payload.update({
      collection: 'caseStudies',
      id: doc.id as never,
      data: { legacyImageUrl: next } as never,
    })
    updated += 1
    console.log(`[case-study] ${slug} -> ${next}`)
  }

  console.log(`Done. Updated ${updated} case study record(s).`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
