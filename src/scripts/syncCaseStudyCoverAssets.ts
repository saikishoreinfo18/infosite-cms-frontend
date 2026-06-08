/**
 * Copies case study cover images from LEGACY_SITE_ROOT into public/legacy/case-studies
 * and normalizes caseStudies.legacyImageUrl for local serving.
 *
 * Run: pnpm cms:sync-case-images
 */
import fs from 'node:fs'
import path from 'node:path'

import { uploadBufferToS3 } from '@/lib/s3Client'
import { isS3StorageEnabled } from '@/lib/s3PublicUrl'
import {
  extractHeroImageFromCaseStudyHtml,
  findCaseStudyHtmlPath,
  publishLegacyAssetToPublicDir,
} from '@/lib/legacyAssetUrl.server'

import { getPayloadClient } from './legacyMigrationUtils'
import { guessMime } from './s3MigrationUtils'

const PUBLIC_CASE_DIR = path.join(process.cwd(), 'public', 'legacy', 'case-studies')
const PLACEHOLDER = '/legacy/images/placeholders/mega-card-placeholder.svg'
const REMOVE_SLUGS = new Set(['foo'])

function normalizeLegacyPath(raw: string, slug: string, contextFilePath?: string): string | null {
  const trimmed = String(raw || '').trim()
  if (!trimmed) return null
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  if (trimmed.startsWith('/legacy/case-studies/')) return trimmed

  const published = publishLegacyAssetToPublicDir({
    slug,
    assetPath: trimmed,
    contextFilePath,
    publicSubdir: 'case-studies',
  })
  if (published && published !== PLACEHOLDER) return published

  return null
}

async function uploadCaseStudyCoverToS3(publicPath: string) {
  if (!isS3StorageEnabled() || !publicPath.startsWith('/legacy/case-studies/')) return
  const fileName = path.basename(publicPath)
  const localFile = path.join(PUBLIC_CASE_DIR, fileName)
  if (!fs.existsSync(localFile)) return
  const key = `legacy/case-studies/${fileName}`
  await uploadBufferToS3({
    key,
    body: fs.readFileSync(localFile),
    contentType: guessMime(localFile),
  })
  console.log(`[case-study] uploaded ${key}`)
}

async function uploadAllCaseStudyCoversToS3() {
  if (!isS3StorageEnabled() || !fs.existsSync(PUBLIC_CASE_DIR)) return
  for (const name of fs.readdirSync(PUBLIC_CASE_DIR)) {
    const full = path.join(PUBLIC_CASE_DIR, name)
    if (!fs.statSync(full).isFile()) continue
    await uploadCaseStudyCoverToS3(`/legacy/case-studies/${name}`)
  }
}

async function removeTestCaseStudies(payload: Awaited<ReturnType<typeof getPayloadClient>>) {
  for (const slug of REMOVE_SLUGS) {
    const found = await payload.find({
      collection: 'caseStudies',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const doc = found.docs[0]
    if (!doc) continue
    await payload.delete({ collection: 'caseStudies', id: doc.id as never })
    console.log(`[case-study] removed test entry: ${slug}`)
  }
}

async function run() {
  if (!fs.existsSync(PUBLIC_CASE_DIR)) fs.mkdirSync(PUBLIC_CASE_DIR, { recursive: true })

  const payload = await getPayloadClient()
  await removeTestCaseStudies(payload)

  const res = await payload.find({
    collection: 'caseStudies',
    limit: 500,
    depth: 0,
  })

  let updated = 0
  for (const doc of res.docs as Array<{ id: string | number; slug?: string; legacyImageUrl?: string }>) {
    const slug = String(doc.slug || '').trim()
    if (!slug || REMOVE_SLUGS.has(slug)) continue

    const htmlPath = findCaseStudyHtmlPath(slug) || undefined
    let legacy = String(doc.legacyImageUrl || '').trim()
    if (!legacy && htmlPath) {
      const extracted = extractHeroImageFromCaseStudyHtml(slug)
      if (extracted?.src) legacy = extracted.src
    }

    const next = normalizeLegacyPath(legacy, slug, htmlPath)
    if (!next || next === legacy) continue

    await uploadCaseStudyCoverToS3(next).catch((err) => {
      console.warn(`[case-study] S3 upload skipped for ${slug}:`, err instanceof Error ? err.message : err)
    })

    await payload.update({
      collection: 'caseStudies',
      id: doc.id as never,
      data: { legacyImageUrl: next } as never,
    })
    updated += 1
    console.log(`[case-study] ${slug} -> ${next}`)
  }

  await uploadAllCaseStudyCoversToS3().catch((err) => {
    console.warn('[case-study] S3 bulk upload failed:', err instanceof Error ? err.message : err)
  })

  console.log(`Done. Updated ${updated} case study record(s).`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
