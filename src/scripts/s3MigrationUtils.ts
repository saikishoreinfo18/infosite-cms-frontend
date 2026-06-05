import fs from 'node:fs'
import path from 'node:path'

import { getPublicServerURL } from '@/lib/publicServerUrl'

/** Load payload-site/.env into process.env (tsx scripts do not auto-load it). */
export function loadDotEnv(): void {
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue
    const i = line.indexOf('=')
    if (i <= 0) continue
    const key = line.slice(0, i).trim()
    if (process.env[key]) continue
    let val = line.slice(i + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    process.env[key] = val
  }
}
import { buildLegacyStaticPublicUrl, getS3PublicBaseUrl, rewriteCmsAssetPathsInHtml } from '@/lib/s3PublicUrl'

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

export type MigrationCli = { dryRun: boolean; limit: number }

export function parseMigrationCli(argv = process.argv.slice(2)): MigrationCli {
  let dryRun = false
  let limit = 0
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dry-run') dryRun = true
    if (argv[i] === '--limit' && argv[i + 1]) {
      limit = Math.max(0, Number(argv[++i]) || 0)
    }
  }
  return { dryRun, limit }
}

export function guessMime(filePath: string): string {
  return EXT_TO_MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
}

export async function fetchBytes(source: string): Promise<Buffer> {
  const res = await fetch(source, { redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${source}`)
  return Buffer.from(await res.arrayBuffer())
}

export async function resolveFileBytes(opts: {
  filename: string
  legacyImageUrl?: string | null
  localDirs?: string[]
}): Promise<Buffer> {
  const dirs = opts.localDirs || [path.join(process.cwd(), 'media')]
  for (const dir of dirs) {
    const local = path.join(dir, opts.filename)
    if (fs.existsSync(local) && fs.statSync(local).isFile()) {
      return fs.readFileSync(local)
    }
  }

  const legacy = (opts.legacyImageUrl || '').trim()
  if (legacy.startsWith('http://') || legacy.startsWith('https://')) {
    return fetchBytes(legacy)
  }

  const base = getPublicServerURL().replace(/\/$/, '')
  const proxyUrl = `${base}/api/media/file/${encodeURIComponent(opts.filename)}`
  try {
    return await fetchBytes(proxyUrl)
  } catch {
    throw new Error(`Could not resolve bytes for ${opts.filename}`)
  }
}

export function rewriteCmsHtmlPaths(html: string): string {
  return rewriteCmsAssetPathsInHtml(html)
}

export function resolvePublicLegacyFile(relativePath: string): string | null {
  const clean = relativePath.replace(/^\/+/, '').replace(/^legacy\//, '')
  const local = path.join(process.cwd(), 'public', 'legacy', clean)
  if (fs.existsSync(local) && fs.statSync(local).isFile()) return local
  return null
}

export function legacyPathToPublicUrl(relativeUnderLegacy: string): string | undefined {
  return buildLegacyStaticPublicUrl(relativeUnderLegacy)
}
