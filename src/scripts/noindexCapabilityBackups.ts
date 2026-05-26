/**
 * Marks capability layout backups as noindex (v2/v3) so they won't be indexed.
 *
 * From repo root `payload-site`: `pnpm exec tsx src/scripts/noindexCapabilityBackups.ts`
 */
import { getPayloadClient } from './legacyMigrationUtils'

const BACKUP_SUFFIX_RE = /-v(2|3)$/

type PageDoc = {
  id: number | string
  slug?: string | null
  seo?: { noIndex?: boolean | null } | null
}

async function main() {
  const payload = await getPayloadClient()
  const pages = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })

  let updated = 0
  for (const doc of pages.docs as unknown as PageDoc[]) {
    const slug = String(doc.slug || '')
    if (!slug.startsWith('capability/')) continue
    if (!BACKUP_SUFFIX_RE.test(slug)) continue

    const noIndexAlready = Boolean(doc.seo && typeof doc.seo === 'object' && doc.seo.noIndex)
    if (noIndexAlready) continue

    await payload.update({
      collection: 'pages',
      id: doc.id as never,
      data: { seo: { ...(doc.seo || {}), noIndex: true } } as never,
    })
    console.log('Set noindex on', slug)
    updated += 1
  }

  console.log(`Done. Updated ${updated} page(s).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

