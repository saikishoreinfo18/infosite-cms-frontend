import {
  buildLexicalFromHtml,
  cleanText,
  ensureLegacyPath,
  ensureMediaForSource,
  getPayloadClient,
  loadModuleDefault,
  slugify,
  upsertBySlug,
} from './legacyMigrationUtils'

type LegacyWhitepaper = {
  title: string
  img?: string
  description?: string
  author?: string
  categories?: string[]
  tags?: string[]
  link?: string
}

function toHtmlList(items: string[] | undefined, title: string): string {
  if (!items?.length) return ''
  const safeItems = items
    .map((item) => cleanText(item))
    .filter(Boolean)
    .map((item) => `<li>${item}</li>`)
    .join('')
  if (!safeItems) return ''
  return `<h3>${title}</h3><ul>${safeItems}</ul>`
}

async function run() {
  const payload = await getPayloadClient()
  const mediaCache = new Map<string, number | string>()

  const sourcePath = ensureLegacyPath('src', 'components', 'Whitepapers', 'whitepapersData.js')
  const whitepapers = await loadModuleDefault<LegacyWhitepaper[]>(sourcePath)

  let imported = 0
  for (const item of whitepapers) {
    const title = cleanText(item.title)
    if (!title) continue
    const slug = slugify(title)
    const topic = cleanText(item.categories?.[0] || 'Whitepaper')
    const excerpt = cleanText(item.description || '').slice(0, 280) || title
    const heroImage = await ensureMediaForSource(payload, item.img || null, title, mediaCache)

    const bodyHtml = [
      `<p>${excerpt}</p>`,
      item.link
        ? `<p><a href="${item.link}" target="_blank" rel="noopener noreferrer">Download PDF</a></p>`
        : '',
      toHtmlList(item.categories, 'Categories'),
      toHtmlList(item.tags?.slice(0, 12), 'Tags'),
    ]
      .filter(Boolean)
      .join('\n')

    await upsertBySlug(payload, 'whitepapers', slug, {
      title,
      slug,
      topic,
      excerpt,
      author: cleanText(item.author || '') || undefined,
      heroImage: heroImage || undefined,
      legacyImageUrl: item.img || undefined,
      content: buildLexicalFromHtml(bodyHtml, `Legacy whitepaper — ${slug}`),
    })

    imported += 1
    console.log(`[legacy:whitepapers] ${imported}/${whitepapers.length} upserted ${slug}`)
  }

  console.log(`[legacy:whitepapers] complete. Imported ${imported} records.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:whitepapers] failed', error)
    process.exit(1)
  })
