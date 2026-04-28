import { getPayloadClient } from './legacyMigrationUtils'
import { buildCareersHtmlBlocks, getCareersHeroBlock } from '../seed/marketingReferenceContent'

async function run() {
  const payload = await getPayloadClient()
  const page = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'careers' } } as never,
    limit: 1,
    depth: 0,
  })

  const careers = page.docs[0]
  if (!careers) {
    console.log('[refresh:careers] page not found')
    process.exit(1)
  }

  await payload.update({
    collection: 'pages',
    id: careers.id as never,
    data: {
      title: String(careers.title || 'Careers'),
      slug: 'careers',
      pageType: (careers.pageType as string) || 'careers',
      mainContent: null,
      layout: [getCareersHeroBlock(), ...buildCareersHtmlBlocks()] as never,
    } as never,
  })

  console.log('[refresh:careers] updated careers layout.')
  process.exit(0)
}

void run().catch((error) => {
  console.error('[refresh:careers] failed', error)
  process.exit(1)
})
