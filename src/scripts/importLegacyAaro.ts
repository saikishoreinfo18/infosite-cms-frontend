import { buildLexicalFromHtml, cleanText, ensureLegacyPath, getPayloadClient, loadJson, upsertBySlug } from './legacyMigrationUtils'

type AaroBlock = Record<string, unknown>
type AaroPage = {
  slug: string
  title?: string
  description?: string
  blocks?: AaroBlock[]
}

type SiteConfig = {
  siteName?: string
  siteDescription?: string
}

function renderBlock(block: AaroBlock): string {
  const type = cleanText(String(block.type || 'section'))
  const title = cleanText(String(block.title || ''))
  const desc = cleanText(String(block.description || ''))
  const paragraphs = Array.isArray(block.paragraphs)
    ? (block.paragraphs as unknown[]).map((p) => cleanText(String(p))).filter(Boolean)
    : []

  const items = Array.isArray(block.items) ? (block.items as Record<string, unknown>[]) : []
  const itemHtml = items
    .map((item) => {
      const iTitle = cleanText(String(item.title || item.shortLabel || ''))
      const iSummary = cleanText(String(item.summary || item.description || item.text || ''))
      if (!iTitle && !iSummary) return ''
      return `<li><strong>${iTitle}</strong>${iSummary ? ` — ${iSummary}` : ''}</li>`
    })
    .filter(Boolean)
    .join('')

  return `
    <section data-type="${type}">
      ${title ? `<h3>${title}</h3>` : ''}
      ${desc ? `<p>${desc}</p>` : ''}
      ${paragraphs.map((p) => `<p>${p}</p>`).join('')}
      ${itemHtml ? `<ul>${itemHtml}</ul>` : ''}
    </section>
  `
}

async function run() {
  const payload = await getPayloadClient()
  const siteConfig = loadJson<SiteConfig>(ensureLegacyPath('src', 'data', 'aaro', 'site-config.json'))
  const pages = loadJson<AaroPage[]>(ensureLegacyPath('src', 'data', 'aaro', 'pages.json'))

  let imported = 0
  for (const page of pages) {
    const routeSuffix = cleanText(page.slug || '')
    const legacyPath = routeSuffix ? `/sites/aaro/${routeSuffix}` : '/sites/aaro'
    const slug = routeSuffix ? `sites/aaro/${routeSuffix}` : 'sites/aaro'
    const title = cleanText(page.title || '') || `${siteConfig.siteName || 'Aaro Hive'} Page`
    const description = cleanText(page.description || siteConfig.siteDescription || '')
    const htmlBody = (page.blocks || []).map((block) => renderBlock(block)).join('\n')

    await upsertBySlug(payload, 'pages', slug, {
      title,
      slug,
      pageType: 'partner',
      legacySourcePath: legacyPath,
      layout: [
        {
          blockType: 'hero',
          eyebrow: 'AARO HIVE',
          title,
          subtitle: description || undefined,
          backgroundType: 'image',
          backgroundImageUrl: '/generic-banner.jpg',
        },
        {
          blockType: 'htmlEmbed',
          label: `Aaro body: ${legacyPath}`,
          html: htmlBody || `<p>${description}</p>`,
          fullBleed: false,
        },
      ],
      mainContent: buildLexicalFromHtml(htmlBody || `<p>${description}</p>`, `Aaro page ${legacyPath}`),
    })
    imported += 1
    console.log(`[legacy:aaro] ${imported}/${pages.length} upserted ${legacyPath}`)
  }

  console.log(`[legacy:aaro] migration complete. Imported ${imported} pages.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:aaro] failed', error)
    process.exit(1)
  })
