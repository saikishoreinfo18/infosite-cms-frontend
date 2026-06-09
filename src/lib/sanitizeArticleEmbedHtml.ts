/**
 * Strip accidental full-page HTML dumps from blog embeds.
 * Safe for client + server (no cheerio).
 */
export function sanitizeArticleEmbedHtml(html: string): string {
  const trimmed = html.trim()
  if (!trimmed) return ''

  const looksLikeDocument = /<!DOCTYPE\s+html/i.test(trimmed) || /<html[\s>]/i.test(trimmed)
  if (!looksLikeDocument) return trimmed

  const detailBody = trimmed.match(
    /<div[^>]*class="[^"]*\bdetail-body\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  )
  if (detailBody?.[1]) {
    const inner = detailBody[1].trim()
    const richtext = inner.match(
      /<div[^>]*class="[^"]*\bpayload-richtext\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    )
    if (richtext?.[1]?.trim()) return richtext[1].trim()
    return inner
  }

  const richtext = trimmed.match(
    /<div[^>]*class="[^"]*\bpayload-richtext\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  )
  if (richtext?.[1]?.trim()) return richtext[1].trim()

  let stripped = trimmed
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<link[^>]*>/gi, '')
    .replace(/<meta[^>]*>/gi, '')
    .replace(/<\/?html[^>]*>/gi, '')
    .replace(/<\/?body[^>]*>/gi, '')

  stripped = stripped
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<section[^>]*class="[^"]*\binner-page-hero\b[^"]*"[\s\S]*?<\/section>/gi, '')

  return stripped.trim()
}
