import {
  buildLexicalFromHtml,
  cleanText,
  ensureLegacyPath,
  evalJsArray,
  extractConstArrayLiteral,
  firstMatch,
  getPayloadClient,
  loadModuleDefault,
  readText,
  upsertBySlug,
} from './legacyMigrationUtils'

type LocationRow = {
  location?: string
  address?: string
  phone?: string
  email?: string
}

function cleanJsxText(source: string): string {
  return cleanText(
    source
      .replace(/import[\s\S]*?from\s+['"][^'"]+['"];?/g, '')
      .replace(/export\s+default[\s\S]*/g, '')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
      .replace(/\{[^{}]*\}/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
}

function htmlFromParagraphs(lines: string[]): string {
  return lines
    .map((line) => cleanText(line))
    .filter((line) => line.length > 2)
    .map((line) => `<p>${line}</p>`)
    .join('\n')
}

async function upsertCareersPage() {
  const payload = await getPayloadClient()
  const filePath = ensureLegacyPath('src', 'components', 'Careers', 'CareersPage.jsx')
  const source = readText(filePath)
  const title = firstMatch(source, /<h1[^>]*>([\s\S]*?)<\/h1>/)
  const openings = firstMatch(source, /<h3[^>]*>([\s\S]*?)<\/h3>/)
  const email = firstMatch(source, /mailto:([^"']+)/)

  const bodyLines = [
    'Build your career with Info Services.',
    openings || 'Current Openings',
    email ? `Send your resume to ${email}.` : '',
  ]

  await upsertBySlug(payload, 'pages', 'careers', {
    title: 'Careers',
    slug: 'careers',
    pageType: 'careers',
    legacySourcePath: '/careers',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'CAREERS',
        title: cleanText(title) || 'Join Our Team',
        subtitle: 'Build the future with us.',
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      {
        blockType: 'htmlEmbed',
        label: 'Careers content',
        html: htmlFromParagraphs(bodyLines),
        fullBleed: false,
      },
    ],
    mainContent: buildLexicalFromHtml(htmlFromParagraphs(bodyLines), 'Legacy careers body'),
  })
}

async function upsertContactPageAndFooter() {
  const payload = await getPayloadClient()
  const locationsPath = ensureLegacyPath('src', 'components', 'ContactUs', 'locationsData.js')
  const locations = await loadModuleDefault<LocationRow[]>(locationsPath)

  const details = locations.flatMap((row) => {
    const items: Array<{ label: string; value: string; icon?: string }> = []
    if (row.address) items.push({ label: `${row.location || 'Location'} address`, value: cleanText(row.address), icon: 'bi bi-geo-alt-fill' })
    if (row.phone) items.push({ label: `${row.location || 'Location'} phone`, value: cleanText(row.phone), icon: 'bi bi-telephone-fill' })
    if (row.email) items.push({ label: `${row.location || 'Location'} email`, value: cleanText(row.email), icon: 'bi bi-envelope-fill' })
    return items
  })

  await upsertBySlug(payload, 'pages', 'contact', {
    title: 'Contact',
    slug: 'contact',
    pageType: 'marketing',
    legacySourcePath: '/contact',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'GET IN TOUCH',
        title: 'Contact Us',
        subtitle: 'Reach out to us for expert IT solutions, cloud services, and AI-driven innovation.',
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      {
        blockType: 'htmlEmbed',
        label: 'Contact locations',
        html: `<ul>${details
          .map((d) => `<li><strong>${d.label}:</strong> ${d.value}</li>`)
          .join('')}</ul>`,
        fullBleed: false,
      },
    ],
    mainContent: buildLexicalFromHtml(
      `<p>Reach out to Info Services for project inquiries and partnerships.</p>`,
      'Legacy contact body',
    ),
  })

  const footer = await payload.findGlobal({ slug: 'footer' })
  await payload.updateGlobal({
    slug: 'footer',
    data: {
      ...(footer as object),
      contactSection: {
        ...(footer?.contactSection || {}),
        details,
      },
    } as never,
  })
}

async function upsertPrivacyPolicyPage() {
  const payload = await getPayloadClient()
  const filePath = ensureLegacyPath('src', 'app', 'privacy-policy', 'page.jsx')
  const source = readText(filePath)

  const browserArrayLiteral = extractConstArrayLiteral(source, 'browsers')
  const browsers = evalJsArray<Array<{ name: string; url: string }>>(browserArrayLiteral)
  const bodyText = cleanJsxText(source)

  const browserLinks = browsers
    .map((item) => `<li><a href="${item.url}" target="_blank" rel="noopener noreferrer">${cleanText(item.name)}</a></li>`)
    .join('')

  const html = `
    <h2>Privacy Policy</h2>
    <p>${bodyText.slice(0, 1200)}</p>
    <h3>Browser Cookie Controls</h3>
    <ul>${browserLinks}</ul>
  `

  await upsertBySlug(payload, 'pages', 'privacy-policy', {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    pageType: 'marketing',
    legacySourcePath: '/privacy-policy',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'LEGAL',
        title: 'Privacy Policy',
        subtitle: 'How we protect and process your information.',
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      { blockType: 'htmlEmbed', label: 'Privacy body', html, fullBleed: false },
    ],
    mainContent: buildLexicalFromHtml(html, 'Legacy privacy policy'),
  })
}

async function upsertObservabilityProductPage() {
  const payload = await getPayloadClient()
  const heroSource = readText(ensureLegacyPath('src', 'components', 'observability', 'HeroSection.jsx'))
  const challengesSource = readText(ensureLegacyPath('src', 'components', 'observability', 'ChallengesSection.jsx'))
  const coreFeaturesSource = readText(ensureLegacyPath('src', 'components', 'observability', 'CoreFeatures.jsx'))
  const whyChooseSource = readText(ensureLegacyPath('src', 'components', 'observability', 'WhyChooseUs.jsx'))

  const heroTitle = firstMatch(heroSource, /<h1[^>]*>([\s\S]*?)<\/h1>/)
  const heroSubtitle = firstMatch(heroSource, /<p[^>]*>([\s\S]*?)<\/p>/)
  const challengeCards = evalJsArray<Array<{ title: string; description: string }>>(
    extractConstArrayLiteral(challengesSource, 'data'),
  )
  const featureCards = evalJsArray<Array<{ title: string; description: string }>>(
    extractConstArrayLiteral(coreFeaturesSource, 'featureData'),
  )
  const whyCards = evalJsArray<Array<{ title: string; description: string }>>(
    extractConstArrayLiteral(whyChooseSource, 'cardData'),
  )

  await upsertBySlug(payload, 'pages', 'product-observability-accelerator', {
    title: 'Observability Accelerator',
    slug: 'product-observability-accelerator',
    pageType: 'marketing',
    legacySourcePath: '/product/observability-accelerator',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'PRODUCT',
        title: cleanText(heroTitle) || 'Observability Accelerator',
        subtitle: cleanText(heroSubtitle) || 'Transform your multi-cloud monitoring.',
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      {
        blockType: 'cardGrid',
        title: 'Challenges',
        cards: challengeCards.map((c) => ({
          title: cleanText(c.title),
          description: cleanText(c.description),
        })),
      },
      {
        blockType: 'cardGrid',
        title: 'Core Features',
        cards: featureCards.map((c) => ({
          title: cleanText(c.title),
          description: cleanText(c.description),
        })),
      },
      {
        blockType: 'cardGrid',
        title: 'Why Choose Us',
        cards: whyCards.map((c) => ({
          title: cleanText(c.title),
          description: cleanText(c.description),
        })),
      },
    ],
    mainContent: buildLexicalFromHtml(
      `<p>Observability Accelerator empowers teams with immediate insights and long-term advantages for multi-cloud monitoring.</p>`,
      'Legacy observability body',
    ),
  })
}

async function run() {
  await upsertCareersPage()
  await upsertContactPageAndFooter()
  await upsertPrivacyPolicyPage()
  await upsertObservabilityProductPage()
  console.log('[legacy:pages] migrated careers/contact/privacy/observability content.')
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:pages] failed', error)
    process.exit(1)
  })
