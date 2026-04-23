import fs from 'node:fs'

import { getPayloadClient } from './legacyMigrationUtils'

function normalizePath(input: string): string {
  const raw = String(input || '').trim()
  if (!raw || !raw.startsWith('/')) return ''
  if (raw === '/') return '/'
  return raw.replace(/\/+$/, '')
}

function extractFooterUrls(source: string): string[] {
  return Array.from(source.matchAll(/url:\s*["'`]([^"'`]+)["'`]/g))
    .map((m) => m[1] || '')
    .filter((v) => v.startsWith('/'))
}

async function run() {
  const payload = await getPayloadClient()

  const dropdownPath = 'd:/xampp/htdocs/infoservices-nextjs-master/src/dropdown/dropdown.json'
  const footerPath = 'd:/xampp/htdocs/infoservices-nextjs-master/src/components/layout/footerNavData.js'

  const dropdown = JSON.parse(fs.readFileSync(dropdownPath, 'utf8')) as Record<string, unknown>
  const footerSource = fs.readFileSync(footerPath, 'utf8')

  const dropdownPaths = Array.from(JSON.stringify(dropdown).matchAll(/"path"\s*:\s*"([^"]+)"/g))
    .map((m) => m[1] || '')
    .filter((v) => v.startsWith('/'))
  const footerPaths = extractFooterUrls(footerSource)
  const legacyPaths = Array.from(new Set([...dropdownPaths, ...footerPaths].map(normalizePath).filter(Boolean)))

  const [pages, services, caseStudies, whitepapers, blogPosts] = await Promise.all([
    payload.find({ collection: 'pages', limit: 1000, depth: 0 }),
    payload.find({ collection: 'services', limit: 1000, depth: 0 }),
    payload.find({ collection: 'caseStudies', limit: 1000, depth: 0 }),
    payload.find({ collection: 'whitepapers', limit: 1000, depth: 0 }),
    payload.find({ collection: 'blogPosts', limit: 1000, depth: 0 }),
  ])

  const current = new Set<string>(['/', '/services', '/blogs', '/case-studies', '/whitepapers', '/about-us', '/contact', '/careers'])
  for (const doc of pages.docs as Array<{ slug?: string | null }>) {
    if (doc.slug) current.add(normalizePath(`/${doc.slug}`))
  }
  for (const doc of services.docs as Array<{ slug?: string | null }>) {
    if (doc.slug) current.add(normalizePath(`/services/${doc.slug}`))
  }
  for (const doc of caseStudies.docs as Array<{ slug?: string | null }>) {
    if (doc.slug) current.add(normalizePath(`/case-studies/${doc.slug}`))
  }
  for (const doc of whitepapers.docs as Array<{ slug?: string | null }>) {
    if (doc.slug) current.add(normalizePath(`/whitepapers/${doc.slug}`))
  }
  for (const doc of blogPosts.docs as Array<{ slug?: string | null; status?: string | null }>) {
    if (doc.slug && doc.status !== 'draft') current.add(normalizePath(`/blogs/${doc.slug}`))
  }

  const aliasMap: Record<string, string> = {
    '/who-we-are': '/about-us',
  }

  const missing: string[] = []
  for (const legacy of legacyPaths) {
    const aliased = aliasMap[legacy] || legacy
    if (!current.has(aliased)) missing.push(legacy)
  }

  console.log(`[parity] legacy nav routes=${legacyPaths.length}`)
  console.log(`[parity] current routes=${current.size}`)
  console.log(`[parity] missing=${missing.length}`)
  for (const path of missing.sort()) console.log(`[parity] missing ${path}`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[parity] failed', error)
    process.exit(1)
  })

