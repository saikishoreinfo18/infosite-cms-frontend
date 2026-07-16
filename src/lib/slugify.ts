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
