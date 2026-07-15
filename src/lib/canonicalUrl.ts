import { getPublicServerURL } from './publicServerUrl'

function cleanPath(value: string): string {
  const [pathname, suffix = ''] = value.trim().split(/([?#].*)/, 2)
  const normalizedPath = `/${pathname.replace(/^\/+|\/+$/g, '')}`.replace(/\/{2,}/g, '/')
  return normalizedPath === '/' ? `/${suffix}` : `${normalizedPath}${suffix}`
}

/** A host-neutral canonical value for storage in Payload. */
export function canonicalPath(path: string): string {
  return cleanPath(path)
}

/**
 * Resolves a stored canonical value for metadata. Editors may provide an absolute
 * override; generated defaults are paths and inherit the active environment host.
 */
export function resolveCanonicalUrl(value: unknown, fallbackPath: string): string {
  const candidate = typeof value === 'string' ? value.trim() : ''
  const fallback = cleanPath(fallbackPath)

  if (/^https?:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate)
      const isKnownSiteHost = ['infoservices.com', 'www.infoservices.com', 'cms-uat.infoservices.com'].includes(parsed.hostname)
      // Older imports stored generated production URLs. Treat a URL that exactly
      // matches this record's route as generated, so dev/prod use their own host.
      if (isKnownSiteHost && cleanPath(parsed.pathname) === fallback && !parsed.search && !parsed.hash) {
        return new URL(fallback, `${getPublicServerURL()}/`).toString()
      }
      return parsed.toString()
    } catch {
      // Fall back to the page route below rather than emitting a malformed canonical.
    }
  }

  return new URL(cleanPath(candidate || fallback), `${getPublicServerURL()}/`).toString()
}

/** True when an old absolute Info Services URL is just a generated route value. */
export function isLegacyGeneratedCanonical(value: unknown, fallbackPath: string): boolean {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return false
  try {
    const parsed = new URL(value)
    return ['infoservices.com', 'www.infoservices.com', 'cms-uat.infoservices.com'].includes(parsed.hostname)
      && cleanPath(parsed.pathname) === cleanPath(fallbackPath)
      && !parsed.search
      && !parsed.hash
  } catch {
    return false
  }
}

export const canonicalRoutes = {
  home: () => '/',
  page: (slug?: string) => canonicalPath(slug || ''),
  blogPost: (slug?: string) => canonicalPath(`blogs/${slug || ''}`),
  blogTag: (slug?: string) => canonicalPath(`blogs/tag/${slug || ''}`),
}
