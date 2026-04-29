import {
  buildIpAcceleratorsHtmlBlocks,
  buildIpClairAiHtmlBlocks,
  getIpAcceleratorsHeroBlock,
  getIpClairAiHeroBlock,
} from '../seed/marketingReferenceContent'
import { getPayloadClient } from './legacyMigrationUtils'

async function refreshSlug(
  slug: string,
  hero: Record<string, unknown>,
  blocks: ReturnType<typeof buildIpClairAiHtmlBlocks> | ReturnType<typeof buildIpAcceleratorsHtmlBlocks>,
) {
  const payload = await getPayloadClient()
  const page = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } } as never,
    limit: 1,
    depth: 0,
  })
  const doc = page.docs[0]
  if (!doc) {
    console.log(`[refresh:ip] page not found: ${slug}`)
    return false
  }
  await payload.update({
    collection: 'pages',
    id: doc.id as never,
    data: {
      title: String((doc as { title?: string }).title || slug),
      slug,
      pageType: ((doc as { pageType?: string }).pageType || 'marketing') as never,
      mainContent: null,
      layout: [hero, ...blocks] as never,
    } as never,
  })
  console.log(`[refresh:ip] updated ${slug}`)
  return true
}

async function run() {
  await refreshSlug('ip-clair-ai', getIpClairAiHeroBlock(), buildIpClairAiHtmlBlocks())
  await refreshSlug('ip-accelerators', getIpAcceleratorsHeroBlock(), buildIpAcceleratorsHtmlBlocks())
  process.exit(0)
}

void run().catch((e) => {
  console.error('[refresh:ip] failed', e)
  process.exit(1)
})
