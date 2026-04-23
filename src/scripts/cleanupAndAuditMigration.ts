import fs from 'node:fs'

import { getPayloadClient } from './legacyMigrationUtils'

type SitemapUrlSet = {
  urlset?: {
    url?: Array<{
      loc?: string[]
    }>
  }
}

const SITEMAP_PATH = 'c:/Users/Srinivas Reddy/Downloads/sitemap.xml'

const EXTRA_CASE_STUDY_SLUGS = [
  'data-quality-pipeline',
  'digital-marketing-gentoolabs',
  'digital-marketing-iguroo',
  'foo',
]

function parseSitemapPaths(xml: string): Set<string> {
  const paths = new Set<string>()
  const matches = xml.matchAll(/<loc>(.*?)<\/loc>/g)
  for (const m of matches) {
    const loc = (m[1] || '').trim()
    if (!loc) continue
    try {
      const u = new URL(loc)
      const p = u.pathname.replace(/\/+$/, '') || '/'
      paths.add(p)
    } catch {
      // Ignore malformed URLs.
    }
  }
  return paths
}

function slugToPath(slug: string): string {
  const s = (slug || '').replace(/^\/+|\/+$/g, '')
  if (!s) return '/'
  return `/${s}`
}

async function cleanupCaseStudies() {
  const payload = await getPayloadClient()
  let removed = 0
  for (const slug of EXTRA_CASE_STUDY_SLUGS) {
    const found = await payload.find({
      collection: 'caseStudies',
      where: { slug: { equals: slug } } as never,
      limit: 1,
      depth: 0,
    })
    const doc = found.docs[0]
    if (!doc) continue
    await payload.delete({
      collection: 'caseStudies',
      id: doc.id as never,
    })
    removed += 1
    console.log(`[cleanup] removed case study: ${slug}`)
  }
  console.log(`[cleanup] removed ${removed} extra case studies.`)
}

async function auditPagesAgainstSitemap() {
  const payload = await getPayloadClient()
  const allPages = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8')
  const sitemapPaths = parseSitemapPaths(xml)

  const pageSlugs = (allPages.docs as Array<{ slug?: string | null }>)
    .map((d) => (d.slug || '').trim())
    .filter(Boolean)
  const uniquePageSlugs = Array.from(new Set(pageSlugs)).sort()
  const pagePaths = uniquePageSlugs.map(slugToPath)

  const notInSitemap = pagePaths.filter((p) => !sitemapPaths.has(p))
  const inSitemap = pagePaths.filter((p) => sitemapPaths.has(p))

  console.log(`[audit] pages total: ${uniquePageSlugs.length}`)
  console.log(`[audit] page paths in sitemap: ${inSitemap.length}`)
  console.log(`[audit] page paths NOT in sitemap: ${notInSitemap.length}`)
  for (const p of notInSitemap) {
    console.log(`[audit:not-in-sitemap] ${p}`)
  }
}

async function run() {
  await cleanupCaseStudies()
  await auditPagesAgainstSitemap()
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[cleanup-audit] failed', error)
    process.exit(1)
  })
