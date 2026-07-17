/**
 * URL-safe slug helpers for CMS document slugs.
 * Converts "Test Blog!" → "test-blog". Path slugs preserve "/".
 */

export function slugifySegment(input: unknown): string {
  return String(input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Single-segment slug (blogs, authors, tags, case studies, whitepapers). */
export function slugify(input: unknown): string {
  return slugifySegment(input)
}

/**
 * Path-style slug for pages (`capability/ai-and-ml-services`).
 * Each segment is slugified; empty segments are dropped.
 */
export function slugifyPath(input: unknown): string | null {
  const raw = String(input || '')
    .replace(/^\/+|\/+$/g, '')
    .trim()
  if (!raw) return null

  const normalized = raw
    .split('/')
    .map((segment) => slugifySegment(segment))
    .filter(Boolean)
    .join('/')

  return normalized || null
}

/**
 * Candidate slug strings to try when resolving a URL param against CMS data.
 * Covers encoded URLs, legacy spaced slugs, and kebab-case variants.
 */
export function slugLookupCandidates(input: unknown): string[] {
  let decoded = String(input || '').trim()
  try {
    decoded = decodeURIComponent(decoded).trim()
  } catch {
    // keep raw
  }
  if (!decoded) return []

  const slugified = slugify(decoded)
  const spaced = decoded.replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
  const spacedSlugified = slugify(spaced)

  return [...new Set([decoded, slugified, spaced, spacedSlugified].filter(Boolean))]
}
