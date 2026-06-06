import { getPublicServerURL } from '@/lib/publicServerUrl'
import { resolveLegacyAssetPublicUrl } from '@/lib/legacyAssetUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

type MediaLike = { url?: string | null } | string | number | null | undefined

export type CaseStudyImageFields = {
  heroImage?: MediaLike
  legacyImageUrl?: string | null
}

function absoluteFromSiteRoot(pathOrUrl: string, baseOverride?: string): string {
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl
  const base = (baseOverride ?? getPublicServerURL()).replace(/\/$/, '')
  return `${base}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

/**
 * Resolve any site asset path to a public URL (S3/CDN when configured).
 * Handles `/legacy/`, `/figma-images/`, `/api/media/file/`, `/api/legacy-files/`, and absolute URLs.
 */
export function resolveAssetUrl(pathOrUrl: string | null | undefined, baseOverride?: string): string | undefined {
  if (!pathOrUrl?.trim()) return undefined

  let value = pathOrUrl.trim()
  const localhostMatch = value.match(/^https?:\/\/localhost(?::\d+)?(\/.*)$/i)
  if (localhostMatch) value = localhostMatch[1]

  if (value.startsWith('http://') || value.startsWith('https://')) return value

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
    const legacyCdn = resolveAssetUrl(legacy, baseOverride)
    if (legacyCdn) return legacyCdn
  }

  const hero = item.heroImage
  if (hero && typeof hero === 'object' && hero.url) {
    return resolveAssetUrl(hero.url, baseOverride)
  }

  if (legacy) {
    const legacyResolved = resolveLegacyAssetPublicUrl(legacy)
    if (legacyResolved) {
      return resolveAssetUrl(legacyResolved, baseOverride)
    }
    const path = legacy.startsWith('/') ? legacy : `/legacy/${legacy.replace(/^\//, '')}`
    return resolveAssetUrl(path, baseOverride)
  }

  return undefined
}
