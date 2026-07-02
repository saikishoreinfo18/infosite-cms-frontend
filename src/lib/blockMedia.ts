import { resolveAssetUrl, resolveMediaURL } from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

/** Upload relation, legacy path string, or hydrated media object from Payload. */
export type BlockMediaRef = { url?: string | null; alt?: string | null } | string | null | undefined

/** Resolve block image/video URL from upload or legacy public path. */
export function resolveBlockMediaUrl(upload: BlockMediaRef, fallbackUrl?: string | null): string {
  if (upload && typeof upload === 'object' && 'url' in upload && upload.url) {
    return resolveAssetUrl(String(upload.url)) || ''
  }
  const path = typeof fallbackUrl === 'string' ? fallbackUrl.trim() : ''
  if (path) return resolvePublicAssetUrl(path)
  return ''
}

export function resolveBlockMediaAlt(upload: BlockMediaRef, fallback = ''): string {
  if (upload && typeof upload === 'object' && 'alt' in upload && upload.alt) {
    return String(upload.alt)
  }
  return fallback
}

export function resolveBlockUpload(upload: BlockMediaRef, fallbackUrl?: string | null): string {
  const fromUpload = resolveMediaURL(upload as never)
  if (fromUpload) return fromUpload
  return resolveBlockMediaUrl(null, fallbackUrl)
}
