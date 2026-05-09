import fs from 'node:fs'
import path from 'node:path'

import {
  buildLexicalFromHtml,
  cleanText,
  ensureLegacyPath,
  evalJsArray,
  extractConstArrayLiteral,
  getPayloadClient,
  readText,
  upsertBySlug,
} from './legacyMigrationUtils'

type CapabilityRow = {
  capability: string
  description: string
  link?: string
  img?: string
}

function trimBody(source: string): string {
  return cleanText(
    source
      .replace(/import[\s\S]*?from\s+['"][^'"]+['"];?/g, '')
      .replace(/export\s+default[\s\S]*/g, '')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
      .replace(/<[^>]+>/g, ' '),
  )
}

function toRouteSlug(link?: string) {
  if (!link) return ''
  return link.replace(/^\/+/, '').replace(/^capability\//, '').replace(/^\/?capability\//, '')
}

async function upsertCapabilities() {
  const payload = await getPayloadClient()
  const capSecPath = ensureLegacyPath('src', 'components', 'Capabilities', 'CapSec.jsx')
  const capSecSource = readText(capSecPath)
  const capArray = evalJsArray<CapabilityRow[]>(extractConstArrayLiteral(capSecSource, 'capdata'))

  const capabilitySlugOverrides: Record<string, string> = {
    GCC: 'gcc',
    'Cloud Migration': 'cloud-migration-services',
    'Managed Service Providers': 'managed-service-providers',
  }

  for (const cap of capArray) {
    const routeSlug = toRouteSlug(cap.link)
    const fallbackSlug = capabilitySlugOverrides[cleanText(cap.capability)]
    const normalizedSlug = routeSlug || fallbackSlug || ''
    if (!normalizedSlug) continue
    const existingService = await payload.find({
      collection: 'services',
      where: { slug: { equals: normalizedSlug } } as never,
      limit: 1,
    })

    if (existingService.docs[0]) {
      await payload.update({
        collection: 'services',
        id: existingService.docs[0].id as never,
        data: {
          title: cleanText(cap.capability),
          excerpt: cleanText(cap.description).slice(0, 300),
          jsonLd: undefined,
        } as never,
      })
      console.log(`[legacy:capabilities] merged into services/${normalizedSlug}`)
      continue
    }

    const pageSlug = `capability/${normalizedSlug}`
    const legacyLink = cap.link || `/capability/${normalizedSlug}`
    const html = `<p>${cleanText(cap.description)}</p><p><a href="${legacyLink}">Legacy route: ${legacyLink}</a></p>`
    await upsertBySlug(payload, 'pages', pageSlug, {
      title: cleanText(cap.capability),
      slug: pageSlug,
      pageType: 'marketing',
      legacySourcePath: cap.link,
      layout: [
        {
          blockType: 'hero',
          eyebrow: 'CAPABILITY',
          title: cleanText(cap.capability),
          subtitle: cleanText(cap.description).slice(0, 220),
          backgroundType: 'image',
          backgroundImageUrl: '/generic-banner.jpg',
        },
        {
          blockType: 'htmlEmbed',
          label: `Capability body - ${routeSlug}`,
          html,
          fullBleed: false,
        },
      ],
      mainContent: buildLexicalFromHtml(html, `Legacy capability — ${routeSlug}`),
    })
    console.log(`[legacy:capabilities] upserted pages/${pageSlug}`)
  }
}

async function upsertTechnologyLandingPages() {
  const payload = await getPayloadClient()
  const techDir = ensureLegacyPath('src', 'components', 'Technologies')
  const techTargets = [
    { folder: 'Aws', slug: 'aws' },
    { folder: 'Azure', slug: 'azure' },
    { folder: 'Gcp', slug: 'gcp' },
    { folder: 'Salesforce', slug: 'salesforce' },
    { folder: 'Databricks', slug: 'databricks' },
    { folder: 'Servicenow', slug: 'servicenow' },
    { folder: 'SAP', slug: 'sap' },
    { folder: 'Snowflake', slug: 'snowflake' },
  ]

  for (const target of techTargets) {
    const filePath = path.join(techDir, target.folder, 'index.jsx')
    if (!fs.existsSync(filePath)) continue
    const source = readText(filePath)
    const body = trimBody(source).slice(0, 2500)
    const titleMatch = source.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)
    const title = cleanText(titleMatch?.[1] || `${target.folder} Services`)
    const pageSlug = `technology/${target.slug}`
    const legacyPath = `/technology/${target.slug}`
    const html = `<p>${body}</p>`

    await upsertBySlug(payload, 'pages', pageSlug, {
      title,
      slug: pageSlug,
      pageType: 'partner',
      legacySourcePath: legacyPath,
      layout: [
        {
          blockType: 'hero',
          eyebrow: 'TECHNOLOGY',
          title,
          subtitle: `Legacy ${target.folder} technology content migrated for CMS editing.`,
          backgroundType: 'image',
          backgroundImageUrl: '/generic-banner.jpg',
        },
        {
          blockType: 'htmlEmbed',
          label: `${target.folder} body`,
          html,
          fullBleed: false,
        },
      ],
      mainContent: buildLexicalFromHtml(html, `Legacy technology — ${target.slug}`),
    })
    console.log(`[legacy:tech] upserted pages/${pageSlug}`)
  }
}

async function run() {
  await upsertCapabilities()
  await upsertTechnologyLandingPages()
  console.log('[legacy:capabilities-tech] migration complete.')
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:capabilities-tech] failed', error)
    process.exit(1)
  })
