/**
 * Upload public/legacy and public/figma-images to S3; rewrite /legacy/ and /figma-images/ in CMS HTML.
 *
 * Run: pnpm cms:migrate-legacy-static [--dry-run]
 */
import fs from 'node:fs'
import path from 'node:path'

import { uploadBufferToS3 } from '@/lib/s3Client'

import { getPayloadClient } from './legacyMigrationUtils'
import { guessMime, loadDotEnv, parseMigrationCli, rewriteCmsHtmlPaths } from './s3MigrationUtils'

loadDotEnv()

type UploadRoot = { localDir: string; s3Prefix: string }

const UPLOAD_ROOTS: UploadRoot[] = [
  { localDir: path.join(process.cwd(), 'public', 'legacy'), s3Prefix: 'legacy' },
  { localDir: path.join(process.cwd(), 'public', 'figma-images'), s3Prefix: 'static/figma-images' },
]

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

function patchUnknown(value: unknown): unknown {
  if (typeof value === 'string') return rewriteCmsHtmlPaths(value)
  if (Array.isArray(value)) return value.map(patchUnknown)
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    const next: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj)) next[k] = patchUnknown(v)
    return next
  }
  return value
}

async function uploadStaticTrees(cli: { dryRun: boolean }) {
  let uploaded = 0
  for (const root of UPLOAD_ROOTS) {
    for (const filePath of walkFiles(root.localDir)) {
      const rel = path.relative(root.localDir, filePath).replace(/\\/g, '/')
      const key = `${root.s3Prefix}/${rel}`
      const body = fs.readFileSync(filePath)
      await uploadBufferToS3({
        key,
        body,
        contentType: guessMime(filePath),
        dryRun: cli.dryRun,
      })
      uploaded += 1
      console.log(`[legacy-static:s3] ${cli.dryRun ? 'dry-run ' : ''}${key}`)
    }
  }
  return uploaded
}

async function rewriteCmsContent(cli: { dryRun: boolean }) {
  const payload = await getPayloadClient()
  let updated = 0

  const pages = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })
  for (const doc of pages.docs as Array<{ id: number | string; layout?: unknown }>) {
    const layout = patchUnknown(doc.layout)
    if (!cli.dryRun) {
      await payload.update({
        collection: 'pages',
        id: doc.id as never,
        data: { layout } as never,
      })
    }
    updated += 1
  }

  const globals = ['homePage', 'siteSettings', 'navigation', 'footer'] as const
  for (const slug of globals) {
    const globalDoc = await payload.findGlobal({ slug, depth: 0 })
    const patched = patchUnknown(globalDoc) as Record<string, unknown>
    if (!cli.dryRun) {
      await payload.updateGlobal({
        slug,
        data: patched as never,
      })
    }
    updated += 1
  }

  return updated
}

async function run() {
  const cli = parseMigrationCli()
  const rewriteOnly = process.argv.includes('--rewrite-only')
  const uploaded = rewriteOnly ? 0 : await uploadStaticTrees(cli)
  const cmsUpdated = await rewriteCmsContent(cli)
  console.log('[legacy-static:s3] complete', { uploaded, cmsUpdated, dryRun: cli.dryRun, rewriteOnly })
}

void run().catch((err) => {
  console.error('[legacy-static:s3] fatal', err)
  process.exit(1)
})
