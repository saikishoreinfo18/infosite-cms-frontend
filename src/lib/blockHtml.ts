import { normalizeLocalhostAssetUrlsInHtml, rewriteCmsAssetPathsInHtml } from '@/lib/s3PublicUrl'

/** Payload `code` fields (legacy) may store a string or an object — normalize for HTML embed blocks. */
function normalizeLegacyHtml(html: string): string {
  return html
    // Smart quotes from copied HTML break attributes: class=”x”
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    // Common mojibake variants seen in migrated content
    .replace(/â€œ|â€\u009d/g, '"')
    .replace(/â€˜|â€™/g, "'")
}

/** Homepage video modal must not live in CMS embeds — it is rendered via HomeVideoModal on `/` only. */
export function stripHomeVideoModal(html: string): string {
  let out = html.replace(/<!--\s*HOME VIDEO MODAL[\s\S]*?-->\s*/gi, '')
  const match = out.match(/<div[^>]*id=["']homeVideoModal["'][^>]*>/i)
  if (!match || match.index === undefined) return out.trim()

  const start = match.index
  let depth = 0
  let i = start
  while (i < out.length) {
    const slice = out.slice(i)
    if (/^<div[\s>]/i.test(slice)) {
      depth += 1
      i += slice.match(/^<div[\s>]/i)![0].length
      continue
    }
    if (/^<\/div>/i.test(slice)) {
      depth -= 1
      i += 6
      if (depth === 0) return (out.slice(0, start) + out.slice(i)).trim()
      continue
    }
    i += 1
  }

  return out.slice(0, start).trim()
}

export function getHtmlEmbedMarkup(raw: unknown): string {
  const finalize = (html: string) =>
    stripHomeVideoModal(
      rewriteCmsAssetPathsInHtml(normalizeLocalhostAssetUrlsInHtml(normalizeLegacyHtml(html))),
    )
  if (typeof raw === 'string') return finalize(raw)
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    if (typeof o.html === 'string') return finalize(o.html)
    const first = Object.values(o).find((v) => typeof v === 'string')
    if (typeof first === 'string') return finalize(first)
  }
  return ''
}
