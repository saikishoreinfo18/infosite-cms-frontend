import { getPublicServerURL } from '@/lib/publicServerUrl'
import { resolveLegacyAssetPublicUrl } from '@/lib/legacyAssetUrl'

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

/** Resolves Payload upload `url` (often relative) to an absolute browser URL. */
export function resolveMediaURL(media: MediaLike): string | undefined {
  if (media == null || typeof media === 'number') return undefined
  if (typeof media === 'string') {
    return absoluteFromSiteRoot(media)
  }
  const url = media.url
  if (!url) return undefined
  return absoluteFromSiteRoot(url)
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
  if (legacy.startsWith('http://') || legacy.startsWith('https://')) {
    return legacy
  }

  const hero = item.heroImage
  if (hero && typeof hero === 'object' && hero.url) {
    return absoluteFromSiteRoot(hero.url, baseOverride)
  }

  const legacyResolved = resolveLegacyAssetPublicUrl(legacy)
  if (legacyResolved) {
    return absoluteFromSiteRoot(legacyResolved, baseOverride)
  }

  if (legacy) {
    const path = legacy.startsWith('/') ? legacy : `/legacy/${legacy.replace(/^\//, '')}`
    return absoluteFromSiteRoot(path, baseOverride)
  }

  return undefined
}
