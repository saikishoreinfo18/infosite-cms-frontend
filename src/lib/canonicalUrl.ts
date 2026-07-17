
import { getPublicServerURL } from '@/lib/publicServerUrl'

function joinOriginAndPath(path: string): string {
  const base = getPublicServerURL().replace(/\/$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

/** Fallback path builders for self-referencing canonicals. */
export const canonicalRoutes = {
  home: () => '/',
  page: (slug: string) => `/${String(slug || '').replace(/^\/+/, '')}`,
  blogPost: (slug: string) => `/blogs/${encodeURIComponent(String(slug || '').trim())}`,
  blogTag: (slug: string) => `/blogs/tag/${encodeURIComponent(String(slug || '').trim())}`,
  blogAuthor: (slug: string) => `/blogs/author/${encodeURIComponent(String(slug || '').trim())}`,
  caseStudy: (slug: string) => `/case-studies/${encodeURIComponent(String(slug || '').trim())}`,
  whitepaper: (slug: string) => `/whitepapers/${encodeURIComponent(String(slug || '').trim())}`,
} as const

/**
 * Prefer an explicit CMS canonical when set; otherwise build an absolute
 * self-referencing URL from the public site origin + fallback path.
 */
export function resolveCanonicalUrl(
  override: string | null | undefined,
  fallbackPath: string,
): string {
  const trimmed = String(override || '').trim()
  if (trimmed) {
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    return joinOriginAndPath(trimmed)
  }
  return joinOriginAndPath(fallbackPath)
}
