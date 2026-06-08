import { EXCEL_AUDIT_PAGE_SECTIONS } from '../seed/excelAuditConfig'
import { buildWhoWeAreHtmlBlocks, getWhoWeAreHeroBlock } from '../seed/marketingReferenceContent'
import { getPayloadClient } from './legacyMigrationUtils'

async function run() {
  const payload = await getPayloadClient()
  const page = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'about-us' } } as never,
    limit: 1,
    depth: 0,
  })

  const about = page.docs[0]
  if (!about) {
    console.log('[refresh:about-us] page not found')
    process.exit(1)
  }

  await payload.update({
    collection: 'pages',
    id: about.id as never,
    data: {
      title: String(about.title || 'Who We Are'),
      slug: 'about-us',
      pageType: (about.pageType as string) || 'about',
      mainContent: null,
      dynamicSections: {
        ...(typeof about.dynamicSections === 'object' && about.dynamicSections !== null
          ? (about.dynamicSections as Record<string, unknown>)
          : {}),
        ...EXCEL_AUDIT_PAGE_SECTIONS['about-us'],
      },
      layout: [getWhoWeAreHeroBlock(), ...buildWhoWeAreHtmlBlocks()] as never,
    } as never,
  })

  console.log('[refresh:about-us] updated about-us layout.')
  process.exit(0)
}

void run().catch((error) => {
  console.error('[refresh:about-us] failed', error)
  process.exit(1)
})
