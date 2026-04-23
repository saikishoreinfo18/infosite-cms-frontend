import { getPayloadClient } from './legacyMigrationUtils'

type PageDoc = {
  id: number | string
  slug?: string | null
  legacySourcePath?: string | null
}

function normalizePath(input?: string | null): string {
  const raw = (input || '').trim()
  if (!raw) return ''
  const noQuery = raw.split('?')[0]
  return noQuery.replace(/^\/+|\/+$/g, '')
}

function convertLegacyFlatSlug(slug: string): string | null {
  if (slug.startsWith('capability-')) return `capability/${slug.slice('capability-'.length)}`
  if (slug.startsWith('technology-')) return `technology/${slug.slice('technology-'.length)}`
  if (slug.startsWith('aws-services-')) return `aws/services/${slug.slice('aws-services-'.length)}`
  if (slug.startsWith('aws-sdp-')) return `aws/sdp/${slug.slice('aws-sdp-'.length)}`
  if (slug.startsWith('sites-aaro-')) return `sites/aaro/${slug.slice('sites-aaro-'.length)}`
  if (slug === 'sites-aaro-home') return 'sites/aaro'
  if (slug === 'product-observability-accelerator') return 'product/observability-accelerator'
  if (slug === 'us-detroit') return 'us/detroit'
  if (slug === 'in-chennai') return 'in/chennai'
  if (slug.startsWith('us-detroit-')) return `us/detroit/${slug.slice('us-detroit-'.length)}`
  return null
}

function resolveTargetSlug(doc: PageDoc): string | null {
  const currentSlug = normalizePath(doc.slug)
  if (!currentSlug || currentSlug.includes('/')) return null

  const source = normalizePath(doc.legacySourcePath)
  if (
    source.startsWith('capability/') ||
    source.startsWith('technology/') ||
    source.startsWith('aws/services/') ||
    source.startsWith('aws/sdp/') ||
    source.startsWith('sites/aaro/') ||
    source === 'sites/aaro' ||
    source === 'product/observability-accelerator' ||
    source === 'us/detroit' ||
    source.startsWith('us/detroit/') ||
    source === 'in/chennai' ||
    source === 'india/chennai'
  ) {
    return source === 'india/chennai' ? 'in/chennai' : source
  }

  return convertLegacyFlatSlug(currentSlug)
}

async function run() {
  const payload = await getPayloadClient()
  const all = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })

  let updated = 0
  for (const raw of all.docs as unknown as PageDoc[]) {
    const fromSlug = normalizePath(raw.slug)
    const toSlug = resolveTargetSlug(raw)
    if (!fromSlug || !toSlug || toSlug === fromSlug) continue

    const collision = await payload.find({
      collection: 'pages',
      where: { slug: { equals: toSlug } } as never,
      limit: 1,
      depth: 0,
    })
    if (collision.docs[0] && String(collision.docs[0].id) !== String(raw.id)) {
      console.warn(`[slug-normalize] skip ${fromSlug} -> ${toSlug} (already exists)`)
      continue
    }

    await payload.update({
      collection: 'pages',
      id: raw.id as never,
      data: { slug: toSlug } as never,
    })
    updated += 1
    console.log(`[slug-normalize] ${fromSlug} -> ${toSlug}`)
  }

  console.log(`[slug-normalize] complete. Updated ${updated} page slugs.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[slug-normalize] failed', error)
    process.exit(1)
  })
