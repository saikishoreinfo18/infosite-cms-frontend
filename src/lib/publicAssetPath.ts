import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

/**
 * Prefix for static files under `public/` when the app is served with a base path (e.g. `/v2`).
 * Mirrors the site layout helper so admin + metadata URLs stay consistent.
 */
export function publicAssetPath(path: string): string {
  if (!path.startsWith('/')) return path
  const BASE_PATH = (process.env.NEXT_BASE_PATH || '').trim()
  if (!BASE_PATH || BASE_PATH === '/') return path
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path
  return `${BASE_PATH}${path}`
}

/** Public URL for images/videos under `/legacy/` or `/figma-images/` (S3 when configured). */
export function publicMediaUrl(path: string): string {
  return resolvePublicAssetUrl(publicAssetPath(path))
}
