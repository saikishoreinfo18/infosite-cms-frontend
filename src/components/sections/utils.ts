export const mediaUrl = (m: unknown): string | undefined => {
  if (!m) return undefined
  let url = typeof m === 'object' && m !== null && 'url' in m ? (m as { url?: string }).url : undefined
  if (url) {
    const serverUrl = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000'
    if (url.startsWith('/')) {
      return `${serverUrl}${url}`
    }
  }
  return url ?? undefined
}

export const mediaAlt = (m: unknown, fallback = ''): string => {
  if (m && typeof m === 'object' && 'alt' in m) return ((m as { alt?: string }).alt as string) || fallback
  return fallback
}
