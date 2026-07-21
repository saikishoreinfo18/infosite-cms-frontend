/**
 * Repair common UTF-8 → Latin-1/Windows-1252 mojibake sequences seen in
 * migrated CMS HTML and plain text (dashes, copyright, curly quotes, etc.).
 */
export function fixMojibakeText(value: string): string {
  if (!value) return value

  return (
    value
      // Curly / smart quotes (proper Unicode → ASCII for safer HTML attrs)
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      // Mojibake curly double quotes
      .replace(/â€œ/g, '"')
      .replace(/â€\u009d|â€/g, '"')
      // Mojibake curly single quotes / apostrophe
      .replace(/â€˜/g, "'")
      .replace(/â€™/g, "'")
      // Em / en dashes (UTF-8 E2 80 94 / E2 80 93 read as Windows-1252)
      .replace(/â€"/g, '—')
      .replace(/â€“/g, '–')
      // Alternate dash mojibake (Latin-1 C2 + Euro-ish sequences seen in dumps)
      .replace(/Â€"|Â€\u0094/g, '—')
      .replace(/Â€“|Â€\u0093/g, '–')
      // Ellipsis
      .replace(/â€¦/g, '…')
      // Copyright / registered / middot / nbsp (C2 xx as Latin-1)
      .replace(/Â©/g, '©')
      .replace(/Â®/g, '®')
      .replace(/Â·/g, '·')
      .replace(/Â\u00a0|Â /g, '\u00a0')
      // Bullet
      .replace(/â€¢/g, '•')
      // Non-breaking hyphen / soft hyphen leftovers
      .replace(/Â­/g, '')
  )
}

export function fixMojibakeHtml(html: string): string {
  return fixMojibakeText(html)
}
