import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

const LEGACY_ROOT = process.env.LEGACY_SITE_ROOT || 'd:/xampp/htdocs/infoservices-nextjs-master'

export function ensureLegacyPath(...parts: string[]) {
  return [LEGACY_ROOT, ...parts].join('/').replace(/\\/g, '/')
}

function resolveRelativePath(base: string, relative: string): string {
  const stack = base.replace(/\\/g, '/').split('/').filter(Boolean)
  for (const part of relative.replace(/\\/g, '/').split('/')) {
    if (part === '..') stack.pop()
    else if (part !== '.' && part) stack.push(part)
  }
  return stack.join('/')
}

function relativeFromLegacyPublic(contextFilePath: string, assetPath: string): string | null {
  const normalizedContext = contextFilePath.replace(/\\/g, '/')
  const publicMarker = '/public/'
  const idx = normalizedContext.toLowerCase().indexOf(publicMarker)
  if (idx < 0) return null

  const publicRoot = normalizedContext.slice(0, idx + publicMarker.length)
  const contextDir = normalizedContext.slice(0, normalizedContext.lastIndexOf('/'))
  const absolute = resolveRelativePath(contextDir, assetPath)
  if (!absolute.startsWith(publicRoot)) return null
  return absolute.slice(publicRoot.length).replace(/^\/+/, '')
}

/**
 * Map a legacy asset path to a browser URL (client-safe — no filesystem access).
 * Serves files from the old site via `/api/legacy-files/…`.
 */
export function resolveLegacyAssetPublicUrl(
  sourceRaw: string | null | undefined,
  contextFilePath?: string,
): string | undefined {
  if (!sourceRaw?.trim()) return undefined
  const value = sourceRaw.trim()

  if (/^https?:\/\//i.test(value)) return value

  if (value.startsWith('/legacy/') || value.startsWith('legacy/') || value.startsWith('/figma-images/')) {
    const cdn = resolvePublicAssetUrl(value.startsWith('/') ? value : `/${value}`)
    if (cdn !== value && /^https?:\/\//i.test(cdn)) return cdn
  }

  if (value.startsWith('/legacy/') || value.startsWith('/api/legacy-files/')) return value

  let relPath: string | undefined

  if (contextFilePath && (value.startsWith('../') || value.startsWith('./'))) {
    relPath = relativeFromLegacyPublic(contextFilePath, value) || undefined
  } else if (value.startsWith('../images/')) {
    relPath = value.replace(/^\.\.\//, '')
  } else if (value.startsWith('../')) {
    relPath = value.replace(/^\.\.\//, '')
  } else if (value.startsWith('/')) {
    relPath = value.replace(/^\/+/, '')
  } else {
    relPath = value
  }

  if (!relPath) return undefined
  const encoded = relPath
    .replace(/\\/g, '/')
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  return `/api/legacy-files/${encoded}`
}
