/**
 * Upload existing Payload media files to S3 and patch DB URLs to CloudFront/S3 public URLs.
 *
 * Run: pnpm cms:migrate-media-s3 [--dry-run] [--limit N]
 */
import type { Media } from '@/payload-types'
import { buildMediaPublicUrl } from '@/lib/s3PublicUrl'
import { uploadBufferToS3 } from '@/lib/s3Client'

import { getPayloadClient } from './legacyMigrationUtils'
import { guessMime, loadDotEnv, parseMigrationCli, resolveFileBytes } from './s3MigrationUtils'

loadDotEnv()

const MEDIA_PREFIX = 'media'

type FileTarget = { filename: string; s3Key: string; mimeGuess: string }

function collectUploadTargets(doc: Media): FileTarget[] {
  const targets: FileTarget[] = []
  const add = (filename: string | null | undefined) => {
    if (!filename?.trim()) return
    const name = filename.trim()
    targets.push({
      filename: name,
      s3Key: `${MEDIA_PREFIX}/${name}`,
      mimeGuess: guessMime(name),
    })
  }
  add(doc.filename)
  add(doc.sizes?.card?.filename)
  add(doc.sizes?.thumb?.filename)
  const seen = new Set<string>()
  return targets.filter((t) => {
    if (seen.has(t.filename)) return false
    seen.add(t.filename)
    return true
  })
}

async function run() {
  const cli = parseMigrationCli()
  const payload = await getPayloadClient()
  const report = { uploaded: 0, updated: 0, skipped: 0, failed: [] as string[] }

  let page = 1
  let processed = 0
  while (true) {
    const res = await payload.find({
      collection: 'media',
      limit: 50,
      page,
      depth: 0,
    })
    if (!res.docs.length) break

    for (const raw of res.docs as Media[]) {
      if (cli.limit && processed >= cli.limit) break
      processed += 1

      const currentUrl = String(raw.url || '')
      if (currentUrl.startsWith('https://') && !currentUrl.includes('/api/media/')) {
        report.skipped += 1
        continue
      }

      const targets = collectUploadTargets(raw)
      if (!targets.length) {
        report.skipped += 1
        continue
      }

      try {
        for (const target of targets) {
          const body = await resolveFileBytes({
            filename: target.filename,
            legacyImageUrl: raw.legacyImageUrl,
          })
          await uploadBufferToS3({
            key: target.s3Key,
            body,
            contentType: target.mimeGuess,
            dryRun: cli.dryRun,
          })
          report.uploaded += 1
          console.log(`[media:s3] ${cli.dryRun ? 'dry-run ' : ''}upload ${target.s3Key}`)
        }

        const mainUrl = raw.filename ? buildMediaPublicUrl(raw.filename, MEDIA_PREFIX) : raw.url
        const cardFilename = raw.sizes?.card?.filename
        const thumbFilename = raw.sizes?.thumb?.filename

        const data: Record<string, unknown> = {}
        if (mainUrl) data.url = mainUrl

        const sizes: Record<string, Record<string, unknown>> = {}
        if (cardFilename) {
          sizes.card = {
            ...(raw.sizes?.card || {}),
            url: buildMediaPublicUrl(cardFilename, MEDIA_PREFIX),
            filename: cardFilename,
          }
        }
        if (thumbFilename) {
          sizes.thumb = {
            ...(raw.sizes?.thumb || {}),
            url: buildMediaPublicUrl(thumbFilename, MEDIA_PREFIX),
            filename: thumbFilename,
          }
        }
        if (Object.keys(sizes).length) data.sizes = sizes

        if (!cli.dryRun && Object.keys(data).length) {
          await payload.update({
            collection: 'media',
            id: raw.id,
            data: data as never,
          })
        }
        report.updated += 1
      } catch (err) {
        const msg = `${raw.id}:${raw.filename} — ${err instanceof Error ? err.message : String(err)}`
        report.failed.push(msg)
        console.error(`[media:s3] FAIL ${msg}`)
      }
    }

    if (cli.limit && processed >= cli.limit) break
    if (!res.hasNextPage) break
    page += 1
  }

  console.log('[media:s3] complete', report)
  if (report.failed.length) process.exit(1)
}

void run().catch((err) => {
  console.error('[media:s3] fatal', err)
  process.exit(1)
})
