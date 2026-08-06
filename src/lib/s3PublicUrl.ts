import { sanitizeAbsoluteAssetUrl } from '@/lib/publicServerUrl'

/** Shared S3 / CloudFront public URL helpers for Payload config and migration scripts. */

export function isS3StorageEnabled(): boolean {
  return Boolean(process.env.S3_BUCKET?.trim() && process.env.S3_REGION?.trim())
}

export function getS3PublicBaseUrl(): string | undefined {
  const configured = (
    process.env.S3_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_MEDIA_CDN_BASE
  )?.trim()
  if (configured) return configured.replace(/\/$/, '')

  const bucket = process.env.S3_BUCKET?.trim()
  const region = process.env.S3_REGION?.trim()
  if (bucket && region) {
    return `https://${bucket}.s3.${region}.amazonaws.com`
  }
  return undefined
}

export function buildS3ObjectPublicUrl(key: string): string | undefined {
  const base = getS3PublicBaseUrl()
  if (!base) return undefined
  const normalized = key.replace(/^\/+/, '').replace(/\\/g, '/')
  return `${base}/${normalized}`
}

export function buildMediaPublicUrl(filename: string, prefix = 'media'): string | undefined {
  if (!filename?.trim()) return undefined
  const key = prefix ? `${prefix}/${filename}` : filename
  return buildS3ObjectPublicUrl(key)
}

export function buildLegacyStaticPublicUrl(relativePath: string): string | undefined {
  const clean = relativePath.replace(/^\/+/, '').replace(/^legacy\//, '')
  if (!clean) return undefined
  return buildS3ObjectPublicUrl(`legacy/${clean}`)
}

export function rewriteLegacyPathToCdn(pathOrUrl: string): string {
  return resolvePublicAssetUrl(pathOrUrl)
}

/**
 * If a full S3 direct URL matches the configured bucket, rewrite it to use
 * the CDN base (CloudFront). No-ops when CDN base equals the S3 base or is unset.
 */
export function normalizeS3Url(url: string): string {
  const cdnBase = getS3PublicBaseUrl()
  if (!cdnBase) return url
  const bucket = process.env.S3_BUCKET?.trim()
  const region = process.env.S3_REGION?.trim()
  if (!bucket || !region) return url
  const s3Base = `https://${bucket}.s3.${region}.amazonaws.com`
  if (cdnBase === s3Base) return url
  if (url.toLowerCase().startsWith(s3Base.toLowerCase())) {
    return cdnBase + url.slice(s3Base.length)
  }
  return url
}

/** Map a site-root asset path to its public S3/CloudFront URL when storage is configured. */
export function resolvePublicAssetUrl(pathOrUrl: string): string {
  const value = pathOrUrl.trim()
  if (!value) return value
  if (value.includes('figma-home')) {
    return value
  }
  if (/^https?:\/\//i.test(value)) {
    const sanitized = sanitizeAbsoluteAssetUrl(value)
    if (/^https?:\/\//i.test(sanitized)) return normalizeS3Url(sanitized)
    return resolvePublicAssetUrl(sanitized)
  }

  const base = getS3PublicBaseUrl()
  if (!base) return value

  if (value.startsWith('/legacy/')) {
    return buildLegacyStaticPublicUrl(value.slice('/legacy/'.length)) || value
  }
  if (value.startsWith('legacy/')) {
    return buildLegacyStaticPublicUrl(value.slice('legacy/'.length)) || value
  }
  if (value.startsWith('/figma-images/')) {
    return buildS3ObjectPublicUrl(`static/figma-images/${value.slice('/figma-images/'.length)}`) || value
  }
  if (value.startsWith('figma-images/')) {
    return buildS3ObjectPublicUrl(`static/figma-images/${value.slice('figma-images/'.length)}`) || value
  }
  const legacyFilesMatch = value.match(/^\/api\/legacy-files\/(.+)$/)
  if (legacyFilesMatch) {
    return buildLegacyStaticPublicUrl(decodeURIComponent(legacyFilesMatch[1])) || value
  }
  const mediaMatch = value.match(/^\/api\/media\/file\/(.+)$/)
  if (mediaMatch) {
    return buildMediaPublicUrl(decodeURIComponent(mediaMatch[1])) || value
  }
  return value
}

function normalizeSmartQuotes(html: string): string {
  // Keep in sync with fixMojibake — import avoided here to prevent circular deps with blockHtml.
  return html
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€\u009d|â€/g, '"')
    .replace(/â€˜/g, "'")
    .replace(/â€™/g, "'")
    .replace(/â€"/g, '—')
    .replace(/â€“/g, '–')
    .replace(/Â€"|Â€\u0094/g, '—')
    .replace(/Â€“|Â€\u0093/g, '–')
    .replace(/â€¦/g, '…')
    .replace(/Â©/g, '©')
    .replace(/Â®/g, '®')
    .replace(/Â·/g, '·')
    .replace(/Â\u00a0|Â /g, '\u00a0')
    .replace(/â€¢/g, '•')
    .replace(/Â­/g, '')
}

/** Rewrite local asset paths inside CMS HTML / rich text to CDN URLs. */
export function rewriteCmsAssetPathsInHtml(html: string): string {
  if (!html) return html
  let next = normalizeSmartQuotes(html)
  const base = getS3PublicBaseUrl()
  if (!base) return next

  // Rewrite direct S3 URLs to CDN
  const bucket = process.env.S3_BUCKET?.trim()
  const region = process.env.S3_REGION?.trim()
  if (bucket && region) {
    const s3Base = `https://${bucket}.s3.${region}.amazonaws.com`
    if (base !== s3Base) {
      next = next.replace(new RegExp(s3Base.replace(/\./g, '\\.'), 'gi'), base)
    }
  }
  next = next.replace(/(["'(])\/legacy\//g, (_, quote) => `${quote}${base}/legacy/`)
  next = next.replace(/(["'(])\/figma-images\//g, (_, quote) => `${quote}${base}/static/figma-images/`)
  next = next.replace(/(["'(])\/api\/legacy-files\/([^"'()>\s]+)/g, (_, quote, encoded) => {
    const rel = decodeURIComponent(String(encoded))
    return `${quote}${base}/legacy/${rel}`
  })
  next = next.replace(/(["'(])\/api\/media\/file\/([^"'()>\s]+)/g, (_, quote, encoded) => {
    const filename = decodeURIComponent(String(encoded))
    return `${quote}${base}/media/${filename}`
  })
  next = next.replace(/url\(\s*\/legacy\//gi, `url(${base}/legacy/`)
  next = next.replace(/url\(\s*\/figma-images\//gi, `url(${base}/static/figma-images/`)
  next = next.replace(
    /https?:\/\/localhost(?::\d+)?\/api\/media\/file\/([^"'\s>)]+)/gi,
    (_, encoded) => `${base}/media/${decodeURIComponent(String(encoded))}`,
  )
  next = next.replace(
    /https?:\/\/localhost(?::\d+)?\/api\/legacy-files\/([^"'\s>)]+)/gi,
    (_, encoded) => `${base}/legacy/${decodeURIComponent(String(encoded))}`,
  )
  next = next.replace(
    /https?:\/\/localhost(?::\d+)?\/legacy\//gi,
    `${base}/legacy/`,
  )
  next = next.replace(
    /https?:\/\/localhost(?::\d+)?\/figma-images\//gi,
    `${base}/static/figma-images/`,
  )
  next = rewriteInsecureOriginAssetUrlsInHtml(next, base)
  return next
}

function rewriteInsecureOriginAssetUrlsInHtml(html: string, cdnBase?: string): string {
  let next = html

  next = next.replace(
    /https?:\/\/(?:localhost(?::\d+)?|\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?)\/api\/media\/file\/([^"'\s>)]+)/gi,
    (_, encoded) => {
      const filename = decodeURIComponent(String(encoded))
      return cdnBase ? `${cdnBase}/media/${filename}` : `/api/media/file/${encoded}`
    },
  )
  next = next.replace(
    /https?:\/\/(?:localhost(?::\d+)?|\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?)\/api\/legacy-files\/([^"'\s>)]+)/gi,
    (_, encoded) => {
      const rel = decodeURIComponent(String(encoded))
      return cdnBase ? `${cdnBase}/legacy/${rel}` : `/api/legacy-files/${encoded}`
    },
  )
  next = next.replace(
    /https?:\/\/(?:localhost(?::\d+)?|\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?)\/legacy\//gi,
    cdnBase ? `${cdnBase}/legacy/` : '/legacy/',
  )
  next = next.replace(
    /https?:\/\/(?:localhost(?::\d+)?|\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?)\/figma-images\//gi,
    cdnBase ? `${cdnBase}/static/figma-images/` : '/figma-images/',
  )
  next = next.replace(
    /https?:\/\/(?:localhost(?::\d+)?|\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?)(\/[^"'\s>)]+)/gi,
    (_, path) => String(path),
  )

  return next
}

/** Normalize hardcoded localhost / raw-IP asset URLs for render (relative paths or CDN). */
export function normalizeLocalhostAssetUrlsInHtml(html: string): string {
  if (!html) return html

  const base = getS3PublicBaseUrl()
  return rewriteInsecureOriginAssetUrlsInHtml(html, base)
}
