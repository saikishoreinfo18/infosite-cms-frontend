const RAW_IP_ORIGIN_RE = /^https?:\/\/\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\/?$/i
const RAW_IP_ORIGIN_WITH_PATH_RE = /^https?:\/\/\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?(\/.*)?$/i
const LOCALHOST_ORIGIN_WITH_PATH_RE = /^https?:\/\/localhost(?::\d+)?(\/.*)?$/i

/** Production fallback when env points at a raw EC2 IP (breaks HTTPS mixed content). */
const PRODUCTION_CANONICAL_ORIGIN = 'https://www.infoservices.com'

export function isRawIpOrigin(url: string): boolean {
  return /^https?:\/\/\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?/i.test(url.trim())
}

/**
 * Strip insecure localhost / raw-IP origins from asset URLs so browsers load same-origin paths.
 * Leaves real CDN / domain URLs unchanged.
 */
export function sanitizeAbsoluteAssetUrl(url: string): string {
  const value = url.trim()
  if (!value) return value

  const ipMatch = value.match(RAW_IP_ORIGIN_WITH_PATH_RE)
  if (ipMatch) return ipMatch[1] || '/'

  const localhostMatch = value.match(LOCALHOST_ORIGIN_WITH_PATH_RE)
  if (localhostMatch) return localhostMatch[1] || '/'

  return value
}

/** Public site origin (must match `serverURL` in Payload config). */
export function getPublicServerURL(): string {
  const canonical = process.env.SITE_CANONICAL_URL?.trim()
  if (canonical) return canonical.replace(/\/$/, '')

  const configured = (
    process.env.PAYLOAD_PUBLIC_SERVER_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'http://localhost:3000'
  ).replace(/\/$/, '')

  if (RAW_IP_ORIGIN_RE.test(configured) || isRawIpOrigin(configured)) {
    if (process.env.NODE_ENV === 'production') {
      return PRODUCTION_CANONICAL_ORIGIN
    }
    return 'http://localhost:3000'
  }

  return configured
}
