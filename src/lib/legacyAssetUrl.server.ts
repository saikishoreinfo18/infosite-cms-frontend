import fs from 'node:fs'
import path from 'node:path'

import { ensureLegacyPath } from '@/lib/legacyAssetUrl'

const LEGACY_PUBLIC = path.join(
  process.env.LEGACY_SITE_ROOT || 'd:/xampp/htdocs/infoservices-nextjs-master',
  'public',
)

const DEFAULT_CASE_IMAGE = '/legacy/images/placeholders/mega-card-placeholder.svg'

/** Resolve a legacy HTML/asset path to an absolute file under the old site's `public/` folder. */
export function toAbsoluteLegacyPublicFile(assetPath: string, contextFilePath?: string): string | null {
  if (!assetPath?.trim()) return null
  const value = assetPath.trim()
  if (/^https?:\/\//i.test(value)) return null

  if (value.startsWith('/')) {
    return path.join(LEGACY_PUBLIC, value.replace(/^\/+/, ''))
  }
  if (value.startsWith('../') || value.startsWith('./')) {
    const base = contextFilePath ? path.dirname(contextFilePath) : LEGACY_PUBLIC
    return path.resolve(base, value)
  }
  return path.join(LEGACY_PUBLIC, value)
}

function sanitizeFileSlug(slug: string): string {
  return slug.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'case-study'
}

/**
 * Copy a legacy public asset into `public/legacy/{subdir}/` for static serving.
 * Used by migration/seed scripts only (Node.js filesystem).
 */
export function publishLegacyAssetToPublicDir(opts: {
  slug: string
  assetPath: string
  contextFilePath?: string
  publicSubdir?: string
}): string {
  const subdir = opts.publicSubdir || 'case-studies'
  const absolute = toAbsoluteLegacyPublicFile(opts.assetPath, opts.contextFilePath)
  if (!absolute || !fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    return DEFAULT_CASE_IMAGE
  }

  const ext = path.extname(absolute).toLowerCase() || '.jpg'
  const fileName = `${sanitizeFileSlug(opts.slug)}${ext}`
  const destDir = path.join(process.cwd(), 'public', 'legacy', subdir)
  const destPath = path.join(destDir, fileName)

  fs.mkdirSync(destDir, { recursive: true })
  try {
    if (!fs.existsSync(destPath)) {
      fs.copyFileSync(absolute, destPath)
    }
  } catch {
    return DEFAULT_CASE_IMAGE
  }

  return `/legacy/${subdir}/${fileName}`
}

export function findCaseStudyHtmlPath(slug: string): string | null {
  const dir = ensureLegacyPath('public', 'case-study')
  if (!fs.existsSync(dir)) return null

  const exact = path.join(dir, `${slug}.html`)
  if (fs.existsSync(exact)) return exact

  const lower = slug.toLowerCase()
  for (const name of fs.readdirSync(dir)) {
    if (!name.toLowerCase().endsWith('.html')) continue
    if (name.replace(/\.html$/i, '').toLowerCase() === lower) {
      return path.join(dir, name)
    }
  }
  return null
}

export function extractHeroImageFromCaseStudyHtml(slug: string): { src: string; htmlPath: string } | null {
  const htmlPath = findCaseStudyHtmlPath(slug)
  if (!htmlPath) return null

  const html = fs.readFileSync(htmlPath, 'utf8')
  const patterns = [
    /class=["'][^"']*abtbnrdiv[^"']*["'][\s\S]*?<img[^>]+src=["']([^"']+)["']/i,
    /class=["'][^"']*aboutbg[^"']*["'][\s\S]*?<img[^>]+src=["']([^"']+)["']/i,
    /<img[^>]+src=["']([^"']+)["'][^>]*class=["'][^"']*img-fluid[^"']*["']/i,
  ]

  for (const pattern of patterns) {
    const match = html.match(pattern)
    const src = (match?.[1] || '').replace(/\s+/g, ' ').trim()
    if (src && !/fav\.png|logo|tick\.svg/i.test(src)) {
      return { src, htmlPath }
    }
  }
  return null
}
