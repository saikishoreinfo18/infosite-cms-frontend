import { transformLexicalFaqContent } from '@/lib/faqAccordionHtml'
import { getPayloadClient } from '@/lib/payload'

const COLLECTIONS = ['blogPosts', 'whitepapers'] as const
const apply = process.argv.includes('--apply')
const dryRun = !apply

async function main() {
  const payload = await getPayloadClient()
  let updated = 0
  let scanned = 0

  for (const collection of COLLECTIONS) {
    let page = 1
    let hasMore = true

    while (hasMore) {
      const result = await payload.find({
        collection,
        depth: 0,
        limit: 50,
        page,
        pagination: true,
      })

      for (const doc of result.docs) {
        scanned += 1
        const content = (doc as { content?: unknown }).content
        const { changed, content: nextContent } = transformLexicalFaqContent(content)
        if (!changed) continue

        updated += 1
        const slug = String((doc as { slug?: string }).slug || doc.id)
        console.log(`[${collection}] ${slug}`)

        if (!dryRun) {
          await payload.update({
            collection,
            id: doc.id,
            data: { content: nextContent },
            depth: 0,
          })
        }
      }

      hasMore = result.hasNextPage
      page += 1
    }
  }

  console.log(
    dryRun
      ? `Dry run complete — ${updated} of ${scanned} documents would be updated. Re-run with --apply to save.`
      : `Updated ${updated} of ${scanned} documents.`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
