import { buildLexicalFromHtml, cleanText, ensureLegacyPath, getPayloadClient, loadModule, readText, upsertBySlug } from './legacyMigrationUtils'

type ServiceContent = { id?: string; title?: string; description?: string }
type ServiceData = { heading?: string; tabs?: string[]; contents?: ServiceContent[] }
type FAQItem = { question?: string; answer?: string }

function toHtmlServiceSections(data: ServiceData): string {
  const sections =
    data.contents?.map((item) => {
      const title = cleanText(item.title || item.id || '')
      const desc = cleanText(item.description || '')
      return `<section><h3>${title || 'Service'}</h3><p>${desc}</p></section>`
    }) || []
  return sections.join('\n')
}

function stripJsx(source: string): string {
  return cleanText(
    source
      .replace(/import[\s\S]*?from\s+['"][^'"]+['"];?/g, ' ')
      .replace(/export\s+default[\s\S]*/g, ' ')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
}

async function upsertDetroit() {
  const payload = await getPayloadClient()
  const detroitServicesMod = await loadModule<{ detroitserviceData: ServiceData }>(
    ensureLegacyPath('src', 'components', 'Detroit', 'detroitserviceData.js'),
  )
  const detroitFaqMod = await loadModule<{ detroitfaqdata: FAQItem[] }>(
    ensureLegacyPath('src', 'components', 'Detroit', 'faqData.js'),
  )
  const detroitserviceData = detroitServicesMod.detroitserviceData as ServiceData
  const detroitfaqdata = detroitFaqMod.detroitfaqdata as FAQItem[]

  await upsertBySlug(payload, 'pages', 'us-detroit', {
    title: 'Detroit',
    slug: 'us-detroit',
    pageType: 'partner',
    legacySourcePath: '/us/detroit',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'LOCATION',
        title: 'Detroit',
        subtitle: 'Managed IT services for business in Detroit.',
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      {
        blockType: 'tabbedServices',
        title: cleanText(detroitserviceData.heading || 'Core services'),
        tabs:
          detroitserviceData.contents?.slice(0, 10).map((content, idx) => ({
            label: cleanText(detroitserviceData.tabs?.[idx] || content.id || `Service ${idx + 1}`),
            title: cleanText(content.title || content.id || `Service ${idx + 1}`),
            body: cleanText(content.description || ''),
          })) || [],
      },
      {
        blockType: 'faq',
        title: 'Frequently Asked Questions',
        items:
          detroitfaqdata?.map((faq) => ({
            question: cleanText(faq.question || ''),
            answer: cleanText(faq.answer || ''),
          })) || [],
      },
    ],
    mainContent: buildLexicalFromHtml(toHtmlServiceSections(detroitserviceData), 'Legacy Detroit'),
  })

  const detroitSubpages: Array<{ slug: string; folder: string }> = [
    { slug: 'ai-and-ml-services', folder: 'AiMl' },
    { slug: 'azure-services', folder: 'Azure' },
    { slug: 'databricks-services', folder: 'Databricks' },
    { slug: 'gcp-services', folder: 'Gcp' },
  ]

  for (const item of detroitSubpages) {
    const sourceFile = ensureLegacyPath('src', 'components', 'Detroit', item.folder, 'index.jsx')
    const source = readText(sourceFile)
    const body = stripJsx(source).slice(0, 2600)
    const heading = cleanText(source.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || item.slug.replace(/-/g, ' '))
    const html = `<p>${body}</p>`

    await upsertBySlug(payload, 'pages', `us-detroit-${item.slug}`, {
      title: heading,
      slug: `us-detroit-${item.slug}`,
      pageType: 'partner',
      legacySourcePath: `/us/detroit/${item.slug}`,
      layout: [
        {
          blockType: 'hero',
          eyebrow: 'DETROIT SERVICES',
          title: heading,
          subtitle: `Migrated from /us/detroit/${item.slug}`,
          backgroundType: 'image',
          backgroundImageUrl: '/generic-banner.jpg',
        },
        {
          blockType: 'htmlEmbed',
          label: `Detroit ${item.slug}`,
          html,
          fullBleed: false,
        },
      ],
      mainContent: buildLexicalFromHtml(html, `Legacy Detroit ${item.slug}`),
    })
  }
}

async function upsertChennai() {
  const payload = await getPayloadClient()
  const chennaiServicesMod = await loadModule<{ chennaiserviceData: ServiceData }>(
    ensureLegacyPath('src', 'components', 'Chennai', 'chennaiserviceData.js'),
  )
  const chennaiFaqMod = await loadModule<{ chennaifaqdata: FAQItem[] }>(
    ensureLegacyPath('src', 'components', 'Chennai', 'faqData.js'),
  )
  const chennaiserviceData = chennaiServicesMod.chennaiserviceData as ServiceData
  const chennaifaqdata = chennaiFaqMod.chennaifaqdata as FAQItem[]

  await upsertBySlug(payload, 'pages', 'in-chennai', {
    title: 'Chennai',
    slug: 'in-chennai',
    pageType: 'partner',
    legacySourcePath: '/in/chennai',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'LOCATION',
        title: 'Chennai',
        subtitle: 'Cloud and digital transformation services in Chennai.',
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      {
        blockType: 'tabbedServices',
        title: cleanText(chennaiserviceData.heading || 'Core services'),
        tabs:
          chennaiserviceData.contents?.slice(0, 8).map((content, idx) => ({
            label: cleanText(chennaiserviceData.tabs?.[idx] || content.id || `Service ${idx + 1}`),
            title: cleanText(content.title || content.id || `Service ${idx + 1}`),
            body: cleanText(content.description || ''),
          })) || [],
      },
      {
        blockType: 'faq',
        title: 'Frequently Asked Questions',
        items:
          chennaifaqdata?.map((faq) => ({
            question: cleanText(faq.question || ''),
            answer: cleanText(faq.answer || ''),
          })) || [],
      },
    ],
    mainContent: buildLexicalFromHtml(toHtmlServiceSections(chennaiserviceData), 'Legacy Chennai'),
  })
}

async function run() {
  await upsertDetroit()
  await upsertChennai()
  console.log('[legacy:locations] migrated detroit and chennai pages.')
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:locations] failed', error)
    process.exit(1)
  })
