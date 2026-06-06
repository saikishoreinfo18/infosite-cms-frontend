/**
 * Import legacyImageUrl sources into Payload media (S3-backed) and wire hero/feature relations.
 *
 * Run: pnpm cms:migrate-legacy-urls [--dry-run] [--limit N]
 */
import fs from 'node:fs'
import path from 'node:path'

import { buildMediaPublicUrl } from '@/lib/s3PublicUrl'

import { ensureMediaForSource, getPayloadClient } from './legacyMigrationUtils'
import { loadDotEnv, parseMigrationCli, resolvePublicLegacyFile } from './s3MigrationUtils'

loadDotEnv()

type CollectionJob = {
  collection: 'blogPosts' | 'caseStudies' | 'whitepapers'
  imageField: 'featureImage' | 'heroImage'
}

const JOBS: CollectionJob[] = [
  { collection: 'blogPosts', imageField: 'featureImage' },
  { collection: 'caseStudies', imageField: 'heroImage' },
  { collection: 'whitepapers', imageField: 'heroImage' },
]

function toImportSource(legacyImageUrl: string): string | null {
  const value = legacyImageUrl.trim()
  if (!value) return null
  if (value.startsWith('http://') || value.startsWith('https://')) return value

  if (value.startsWith('/legacy/')) {
    const local = resolvePublicLegacyFile(value)
    if (local) return local
    return value
  }

  if (value.startsWith('../images/')) {
    const basename = path.basename(value)
    const mediaLocal = path.join(process.cwd(), 'media', basename)
    if (fs.existsSync(mediaLocal)) return mediaLocal
    const publicLocal = path.join(process.cwd(), 'public', value.replace(/^\.\.\//, ''))
    if (fs.existsSync(publicLocal)) return publicLocal
  }

  if (value.startsWith('../')) {
    const normalized = value.replace(/^\.\.\//, '')
    const local = path.join(process.cwd(), 'public', normalized)
    if (fs.existsSync(local)) return local
    const mediaLocal = path.join(process.cwd(), 'media', path.basename(normalized))
    if (fs.existsSync(mediaLocal)) return mediaLocal
  }

  if (value.startsWith('/')) {
    const local = path.join(process.cwd(), 'public', value.replace(/^\/+/, ''))
    if (fs.existsSync(local)) return local
  }

  return value
}

async function run() {
  const cli = parseMigrationCli()
  const payload = await getPayloadClient()
  const cache = new Map<string, number | string>()
  const report = { updated: 0, skipped: 0, failed: [] as string[] }

  for (const job of JOBS) {
    let page = 1
    let processed = 0
    while (true) {
      const res = await payload.find({
        collection: job.collection,
        limit: 50,
        page,
        depth: 0,
      })
      if (!res.docs.length) break

      for (const doc of res.docs as unknown as Array<Record<string, unknown>>) {
        if (cli.limit && processed >= cli.limit) break
        processed += 1

        const legacyImageUrl = String(doc.legacyImageUrl || '').trim()
        if (!legacyImageUrl) {
          report.skipped += 1
          continue
        }

        if (
          legacyImageUrl.includes('amazonaws.com') ||
          legacyImageUrl.includes('infoservices-website-cms-prod-media')
        ) {
          report.skipped += 1
          continue
        }

        if (doc[job.imageField]) {
          report.skipped += 1
          continue
        }

        const source = toImportSource(legacyImageUrl)
        if (!source) {
          report.skipped += 1
          continue
        }

        try {
          let mediaId: number | string | null = null
          if (!cli.dryRun) {
            mediaId = await ensureMediaForSource(
              payload,
              source,
              String(doc.title || doc.slug || 'Asset'),
              cache,
            )
          }

          const data: Record<string, unknown> = {}
          if (mediaId) {
            data[job.imageField] = mediaId
            const mediaDoc = await payload.findByID({
              collection: 'media',
              id: mediaId,
              depth: 0,
            })
            const cdnUrl =
              (mediaDoc as { url?: string }).url ||
              buildMediaPublicUrl(String((mediaDoc as { filename?: string }).filename || ''))
            if (cdnUrl) data.legacyImageUrl = cdnUrl
          }

          if (!cli.dryRun && Object.keys(data).length) {
            await payload.update({
              collection: job.collection,
              id: doc.id as never,
              data: data as never,
            })
          }

          report.updated += 1
          console.log(
            `[legacy-urls:s3] ${cli.dryRun ? 'dry-run ' : ''}${job.collection}/${doc.slug} <- ${legacyImageUrl}`,
          )
        } catch (err) {
          const msg = `${job.collection}/${doc.slug} — ${err instanceof Error ? err.message : String(err)}`
          report.failed.push(msg)
          console.error(`[legacy-urls:s3] FAIL ${msg}`)
        }
      }

      if (cli.limit && processed >= cli.limit) break
      if (!res.hasNextPage) break
      page += 1
    }
  }

  console.log('[legacy-urls:s3] complete', report)
  if (report.failed.length) process.exit(1)
}

void run().catch((err) => {
  console.error('[legacy-urls:s3] fatal', err)
  process.exit(1)
})
