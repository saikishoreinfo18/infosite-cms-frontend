import { getPublicServerURL, sanitizeAbsoluteAssetUrl } from '@/lib/publicServerUrl'
import { resolveLegacyAssetPublicUrl } from '@/lib/legacyAssetUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

type MediaLike = { url?: string | null } | string | number | null | undefined

export type CaseStudyImageFields = {
  heroImage?: MediaLike
  legacyImageUrl?: string | null
}

export type BlogPostImageFields = {
  featureImage?: MediaLike
  heroImage?: MediaLike
  legacyImageUrl?: string | null
}

function absoluteFromSiteRoot(pathOrUrl: string, baseOverride?: string): string {
  const value = pathOrUrl.trim()
  if (!value) return value

  if (value.startsWith('http://') || value.startsWith('https://')) {
    return sanitizeAbsoluteAssetUrl(value)
  }

  // Same-origin relative paths avoid mixed content when env uses a raw HTTP IP.
  if (value.startsWith('/')) return value

  const base = (baseOverride ?? getPublicServerURL()).replace(/\/$/, '')
  return `${base}/${value.replace(/^\/+/, '')}`
}

/**
 * Resolve any site asset path to a public URL (S3/CDN when configured).
 * Handles `/legacy/`, `/figma-images/`, `/api/media/file/`, `/api/legacy-files/`, and absolute URLs.
 */
export function resolveAssetUrl(pathOrUrl: string | null | undefined, baseOverride?: string): string | undefined {
  if (!pathOrUrl?.trim()) return undefined

  let value = pathOrUrl.trim()
  if (value.startsWith('http://') || value.startsWith('https://')) {
    const sanitized = sanitizeAbsoluteAssetUrl(value)
    if (sanitized.startsWith('http://') || sanitized.startsWith('https://')) return sanitized
    value = sanitized
  }

  const cdn = resolvePublicAssetUrl(value)
  if (/^https?:\/\//i.test(cdn)) return cdn

  return absoluteFromSiteRoot(cdn, baseOverride)
}

/** Resolves Payload upload `url` (often relative) to an absolute browser URL on S3 when configured. */
export function resolveMediaURL(media: MediaLike, baseOverride?: string): string | undefined {
  if (media == null || typeof media === 'number') return undefined
  if (typeof media === 'string') {
    return resolveAssetUrl(media, baseOverride)
  }
  const url = media.url
  if (!url) return undefined
  return resolveAssetUrl(url, baseOverride)
}

function isBrokenBrowserAssetUrl(url: string): boolean {
  return url.includes('/../') || url.includes('/./')
}

/** Case study covers live in `public/legacy/case-studies/` and may not exist on the media CDN yet. */
function isCaseStudyCoverPath(pathOrUrl: string): boolean {
  return /(?:^|\/)legacy\/case-studies\//i.test(pathOrUrl.replace(/\\/g, '/'))
}

/**
 * Resolve case study image paths without rewriting synced covers to the media CDN
 * (those files are copied into `public/legacy/case-studies/` during sync).
 */
function resolveCaseStudyAssetUrl(
  pathOrUrl: string | null | undefined,
  baseOverride?: string,
): string | undefined {
  if (!pathOrUrl?.trim()) return undefined

  let value = pathOrUrl.trim()
  if (value.startsWith('http://') || value.startsWith('https://')) {
    value = sanitizeAbsoluteAssetUrl(value)
  }

  if (/^https?:\/\//i.test(value) && isCaseStudyCoverPath(value)) {
    const file = value.split('/').pop()
    if (file) return absoluteFromSiteRoot(`/legacy/case-studies/${file}`, baseOverride)
  }

  if (value.startsWith('/legacy/case-studies/') || value.startsWith('legacy/case-studies/')) {
    const path = value.startsWith('/') ? value : `/${value}`
    return absoluteFromSiteRoot(path, baseOverride)
  }

  return resolveAssetUrl(pathOrUrl, baseOverride)
}

/**
 * Case study card / hero image: prefer absolute `legacyImageUrl` (reliable CDN),
 * then Payload `heroImage`, then relative legacy path under `/legacy/`.
 * `baseOverride` is used by live preview (e.g. pass `serverURL` from `useLivePreview`).
 */
export function resolveCaseStudyCoverUrl(
  item: CaseStudyImageFields,
  baseOverride?: string,
): string | undefined {
  const legacy = (item.legacyImageUrl || '').trim()

  if (legacy) {
    if (isCaseStudyCoverPath(legacy)) {
      const url = resolveCaseStudyAssetUrl(legacy, baseOverride)
      if (url) return url
    } else if (/^https?:\/\//i.test(legacy)) {
      const url = resolveCaseStudyAssetUrl(legacy, baseOverride)
      if (url) return url
    } else if (
      legacy.startsWith('../') ||
      legacy.startsWith('./') ||
      (!legacy.startsWith('/') && !legacy.startsWith('http'))
    ) {
      const legacyPublic = resolveLegacyAssetPublicUrl(legacy)
      if (legacyPublic) {
        const url = resolveCaseStudyAssetUrl(legacyPublic, baseOverride)
        if (url) return url
      }
    } else {
      const url = resolveCaseStudyAssetUrl(legacy, baseOverride)
      if (url && !isBrokenBrowserAssetUrl(url)) return url
    }
  }

  const hero = item.heroImage
  if (hero && typeof hero === 'object' && hero.url) {
    const url = resolveCaseStudyAssetUrl(hero.url, baseOverride)
    if (url) return url
  }

  if (legacy) {
    const legacyResolved = resolveLegacyAssetPublicUrl(legacy)
    if (legacyResolved) {
      return resolveCaseStudyAssetUrl(legacyResolved, baseOverride)
    }
    const path = legacy.startsWith('/') ? legacy : `/legacy/${legacy.replace(/^\//, '')}`
    const url = resolveCaseStudyAssetUrl(path, baseOverride)
    if (url && !isBrokenBrowserAssetUrl(url)) return url
  }

  return undefined
}

/** Blog card / home impact image: featureImage → heroImage → legacyImageUrl. */
export function resolveBlogPostImageUrl(
  post: BlogPostImageFields,
  baseOverride?: string,
): string | undefined {
  const feature = post.featureImage
  if (feature && typeof feature === 'object') {
    const url = resolveMediaURL(feature, baseOverride)
    if (url) return url
  }
  const hero = post.heroImage
  if (hero && typeof hero === 'object') {
    const url = resolveMediaURL(hero, baseOverride)
    if (url) return url
  }
  const legacy = (post.legacyImageUrl || '').trim()
  if (legacy) return resolveAssetUrl(legacy, baseOverride)
  return undefined
}

export type WhitepaperImageFields = {
  heroImage?: MediaLike
  legacyImageUrl?: string | null
}

/** Whitepaper card image: heroImage → legacyImageUrl. */
export function resolveWhitepaperCoverUrl(
  item: WhitepaperImageFields,
  baseOverride?: string,
): string | undefined {
  const hero = item.heroImage
  if (hero && typeof hero === 'object') {
    const url = resolveMediaURL(hero, baseOverride)
    if (url) return url
  }
  const legacy = (item.legacyImageUrl || '').trim()
  if (legacy) return resolveAssetUrl(legacy, baseOverride)
  return undefined
}
