import { getPublicServerURL } from '@/lib/publicServerUrl'

type MediaLike = { url?: string | null } | string | number | null | undefined

/** Resolves Payload upload `url` (often relative) to an absolute browser URL. */
export function resolveMediaURL(media: MediaLike): string | undefined {
  if (media == null || typeof media === 'number') return undefined
  if (typeof media === 'string') {
    return resolvePath(media)
  }
  const url = media.url
  if (!url) return undefined
  return resolvePath(url)
}

function resolvePath(url: string) {
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const base = getPublicServerURL().replace(/\/$/, '')
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`
}
