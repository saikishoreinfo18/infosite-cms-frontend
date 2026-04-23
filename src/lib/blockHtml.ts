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

export function getHtmlEmbedMarkup(raw: unknown): string {
  if (typeof raw === 'string') return normalizeLegacyHtml(raw)
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    if (typeof o.html === 'string') return normalizeLegacyHtml(o.html)
    const first = Object.values(o).find((v) => typeof v === 'string')
    if (typeof first === 'string') return normalizeLegacyHtml(first)
  }
  return ''
}
