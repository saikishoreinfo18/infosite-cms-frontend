/**
 * Adds generated, host-neutral canonical paths only where the field is blank.
 * Default mode is read-only: pnpm cms:backfill-canonicals
 * Write mode: pnpm cms:backfill-canonicals --apply
 */
import { canonicalRoutes, isLegacyGeneratedCanonical } from '@/lib/canonicalUrl'
import { getPayloadClient } from '@/lib/payload'

type SeoDoc = { id: number | string; slug?: string | null; seo?: { canonicalUrl?: string | null } | null }

const apply = process.argv.includes('--apply')

function needsCanonical(doc: SeoDoc, route: string) {
  return !doc.seo?.canonicalUrl?.trim() || isLegacyGeneratedCanonical(doc.seo.canonicalUrl, route)
}

async function backfillCollection(
  collection: 'pages' | 'blogPosts' | 'blogTags',
  routeFor: (slug: string) => string,
) {
  const payload = await getPayloadClient()
  const result = await payload.find({ collection, limit: 2000, depth: 0 })
  let changed = 0

  for (const doc of result.docs as SeoDoc[]) {
    if (!doc.slug) continue
    const canonicalUrl = routeFor(doc.slug)
    if (!needsCanonical(doc, canonicalUrl)) continue
    console.log(`[canonical-backfill] ${collection}:${doc.id} -> ${canonicalUrl}`)
    if (apply) {
      await payload.update({
        collection,
        id: doc.id as never,
        data: { seo: { ...(doc.seo || {}), canonicalUrl } } as never,
      })
    }
    changed += 1
  }
  return changed
}

async function run() {
  const payload = await getPayloadClient()
  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 }) as SeoDoc
  let homeChanged = 0
  if (needsCanonical(home, canonicalRoutes.home())) {
    console.log(`[canonical-backfill] homePage -> ${canonicalRoutes.home()}`)
    if (apply) {
      await payload.updateGlobal({ slug: 'homePage', data: { seo: { ...(home.seo || {}), canonicalUrl: canonicalRoutes.home() } } as never })
    }
    homeChanged = 1
  }

  const [pages, posts, tags] = await Promise.all([
    backfillCollection('pages', canonicalRoutes.page),
    backfillCollection('blogPosts', canonicalRoutes.blogPost),
    backfillCollection('blogTags', canonicalRoutes.blogTag),
  ])
  console.log(`[canonical-backfill] ${apply ? 'applied' : 'dry run'}: home=${homeChanged} pages=${pages} posts=${posts} tags=${tags}`)
}

void run().catch((error) => {
  console.error('[canonical-backfill] failed', error)
  process.exit(1)
})
