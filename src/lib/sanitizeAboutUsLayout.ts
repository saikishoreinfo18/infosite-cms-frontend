/** Strip stray video / hero blocks that sometimes appear below About Us page content in CMS HTML. */
function stripTrailingVideoFromHtml(html: string): string {
  let out = html

  out = out.replace(/<div[^>]*id=["']homeVideoModal["'][\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi, '')
  out = out.replace(/<section[^>]*class="[^"]*v5-hero-section[^"]*"[\s\S]*?<\/section>/gi, '')
  out = out.replace(
    /<section[^>]*>[\s\S]*?who-we-are\.mp4[\s\S]*?<\/section>/gi,
    '',
  )
  out = out.replace(/<video[\s\S]*?who-we-are\.mp4[\s\S]*?<\/video>/gi, '')
  out = out.replace(
    /<div[^>]*class="[^"]*v5-hero-video-bg[^"]*"[\s\S]*?<\/div>/gi,
    '',
  )

  return out.trim()
}

export function sanitizeAboutUsPage(page: Record<string, unknown>): Record<string, unknown> {
  const layout = Array.isArray(page.layout) ? page.layout : []
  let seenHero = false
  const sanitized: unknown[] = []

  for (const block of layout) {
    if (!block || typeof block !== 'object') continue
    const row = block as Record<string, unknown>

    if (row.blockType === 'hero') {
      if (seenHero) continue
      seenHero = true
    }

    if (row.blockType === 'htmlEmbed' && typeof row.html === 'string') {
      sanitized.push({ ...row, html: stripTrailingVideoFromHtml(row.html) })
      continue
    }

    sanitized.push(row)
  }

  return { ...page, layout: sanitized }
}
