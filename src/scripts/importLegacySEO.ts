import { ensureLegacyPath, getPayloadClient, loadJson } from './legacyMigrationUtils'

type SeoEntry = {
  title?: string
  description?: string
  keywords?: string
}

type Target = { collection: 'pages' | 'caseStudies' | 'services' | 'whitepapers'; slug: string }

function normalizePath(rawPath: string): string {
  const trimmed = rawPath.trim()
  if (!trimmed) return '/'
  const noQuery = trimmed.split('?')[0]
  return noQuery.endsWith('/') && noQuery !== '/' ? noQuery.slice(0, -1) : noQuery
}

function matchPath(pathname: string): Target | null {
  const path = normalizePath(pathname)
  const staticMap: Record<string, Target> = {
    '/': { collection: 'pages', slug: 'home' },
    '/about-us': { collection: 'pages', slug: 'about-us' },
    '/contact': { collection: 'pages', slug: 'contact' },
    '/contact-us': { collection: 'pages', slug: 'contact' },
    '/careers': { collection: 'pages', slug: 'careers' },
    '/industries': { collection: 'pages', slug: 'industries' },
    '/privacy-policy': { collection: 'pages', slug: 'privacy-policy' },
    '/whitepapers': { collection: 'pages', slug: 'whitepapers' },
    '/case-study': { collection: 'pages', slug: 'case-studies' },
    '/case-studies': { collection: 'pages', slug: 'case-studies' },
    '/technology': { collection: 'pages', slug: 'technology' },
    '/product': { collection: 'pages', slug: 'product' },
    '/capability': { collection: 'pages', slug: 'services' },
    '/us/detroit': { collection: 'pages', slug: 'us/detroit' },
    '/india/chennai': { collection: 'pages', slug: 'in/chennai' },
    '/in/chennai': { collection: 'pages', slug: 'in/chennai' },
  }
  if (staticMap[path]) return staticMap[path]

  const caseStudyMatch = path.match(/^\/case-study\/([^/]+)$/)
  if (caseStudyMatch) return { collection: 'caseStudies', slug: caseStudyMatch[1] }

  const capabilityMatch = path.match(/^\/capability\/([^/]+)$/)
  if (capabilityMatch) return { collection: 'pages', slug: `capability/${capabilityMatch[1]}` }

  const techMatch = path.match(/^\/technology\/([^/]+)$/)
  if (techMatch) return { collection: 'pages', slug: `technology/${techMatch[1]}` }

  const awsServicesMatch = path.match(/^\/aws\/services\/([^/]+)$/)
  if (awsServicesMatch) return { collection: 'pages', slug: `aws/services/${awsServicesMatch[1]}` }

  const awsSdpMatch = path.match(/^\/aws\/sdp\/([^/]+)$/)
  if (awsSdpMatch) return { collection: 'pages', slug: `aws/sdp/${awsSdpMatch[1]}` }

  const detroitSubMatch = path.match(/^\/us\/detroit\/([^/]+)$/)
  if (detroitSubMatch) return { collection: 'pages', slug: `us-detroit-${detroitSubMatch[1]}` }

  const aaroMatch = path.match(/^\/sites\/aaro(?:\/(.*))?$/)
  if (aaroMatch) {
    const suffix = (aaroMatch[1] || '').replace(/^\/+|\/+$/g, '')
    return { collection: 'pages', slug: suffix ? `sites/aaro/${suffix}` : 'sites/aaro' }
  }

  return null
}

function resolveWildcardEntry(pathname: string, seoMap: Record<string, SeoEntry>): SeoEntry | null {
  const direct = seoMap[pathname]
  if (direct) return direct
  for (const [key, value] of Object.entries(seoMap)) {
    if (!key.endsWith('*')) continue
    const prefix = key.slice(0, -1)
    if (pathname.startsWith(prefix)) return value
  }
  return null
}

async function run() {
  const payload = await getPayloadClient()
  const seoMap = loadJson<Record<string, SeoEntry>>(ensureLegacyPath('src', 'components', 'Seo', 'seo_metadata.json'))
  const jsonLdMap = loadJson<Record<string, unknown>>(ensureLegacyPath('src', 'data', 'jsonld-schemas.json'))

  let seoUpdated = 0
  for (const [pathKey, seo] of Object.entries(seoMap)) {
    const normalized = normalizePath(pathKey)
    const target = matchPath(normalized)
    if (!target) continue

    const found = await payload.find({
      collection: target.collection,
      where: { slug: { equals: target.slug } } as never,
      limit: 1,
    })
    const doc = found.docs[0]
    if (!doc) continue

    if (target.collection === 'pages') {
      await payload.update({
        collection: 'pages',
        id: doc.id as never,
        data: {
          seo: {
            ...(doc as { seo?: object }).seo,
            title: seo.title || undefined,
            description: seo.description || undefined,
          },
        } as never,
      })
    } else if (target.collection === 'caseStudies') {
      await payload.update({
        collection: 'caseStudies',
        id: doc.id as never,
        data: {
          title: seo.title || (doc as { title?: string }).title,
          excerpt: seo.description || (doc as { excerpt?: string }).excerpt,
        } as never,
      })
    } else if (target.collection === 'services') {
      await payload.update({
        collection: 'services',
        id: doc.id as never,
        data: {
          excerpt: seo.description || (doc as { excerpt?: string }).excerpt,
        } as never,
      })
    } else if (target.collection === 'whitepapers') {
      await payload.update({
        collection: 'whitepapers',
        id: doc.id as never,
        data: {
          excerpt: seo.description || (doc as { excerpt?: string }).excerpt,
        } as never,
      })
    }
    seoUpdated += 1
  }

  let jsonLdUpdated = 0
  for (const [pathKey, jsonLd] of Object.entries(jsonLdMap)) {
    const normalized = normalizePath(pathKey)
    const target = matchPath(normalized)
    if (!target) continue

    const found = await payload.find({
      collection: target.collection,
      where: { slug: { equals: target.slug } } as never,
      limit: 1,
    })
    const doc = found.docs[0]
    if (!doc) continue

    const jsonLdString = JSON.stringify(jsonLd, null, 2)
    await payload.update({
      collection: target.collection as never,
      id: doc.id as never,
      data: {
        jsonLd: jsonLdString,
      } as never,
    })
    jsonLdUpdated += 1
  }

  // Backfill any remaining pages missing seo from exact/wildcard mapping.
  const allPages = await payload.find({ collection: 'pages', limit: 500 })
  for (const page of allPages.docs as Array<{ id: string | number; legacySourcePath?: string; seo?: SeoEntry }>) {
    const srcPath = normalizePath(page.legacySourcePath || '')
    if (!srcPath) continue
    const seo = resolveWildcardEntry(srcPath, seoMap)
    if (!seo || (page.seo?.title && page.seo?.description)) continue
    await payload.update({
      collection: 'pages',
      id: page.id as never,
      data: {
        seo: {
          ...(page.seo || {}),
          title: seo.title || page.seo?.title,
          description: seo.description || page.seo?.description,
        },
      } as never,
    })
  }

  console.log(`[legacy:seo] complete. SEO updates=${seoUpdated}, jsonLd updates=${jsonLdUpdated}`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:seo] failed', error)
    process.exit(1)
  })
