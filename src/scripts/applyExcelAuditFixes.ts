import { EXCEL_AUDIT_PAGE_SECTIONS } from '../seed/excelAuditConfig'
import { getPayloadClient } from './legacyMigrationUtils'

async function run() {
  const payload = await getPayloadClient()
  let updated = 0

  for (const [slug, dynamicSections] of Object.entries(EXCEL_AUDIT_PAGE_SECTIONS)) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const page = found.docs[0] as Record<string, unknown> | undefined
    if (!page?.id) {
      console.warn(`[excel-audit] page not found: ${slug}`)
      continue
    }

    const existing =
      page.dynamicSections && typeof page.dynamicSections === 'object'
        ? (page.dynamicSections as Record<string, unknown>)
        : {}

    await payload.update({
      collection: 'pages',
      id: page.id as never,
      data: {
        dynamicSections: {
          ...existing,
          ...dynamicSections,
        },
      } as never,
    })
    updated += 1
    console.log(`[excel-audit] updated ${slug}`, dynamicSections)
  }

  console.log(`[excel-audit] done (${updated} pages).`)
  process.exit(0)
}

void run().catch((error) => {
  console.error('[excel-audit] failed', error)
  process.exit(1)
})
