/**
 * Fill empty caseStudies.publishedAt so archive/home sort by -publishedAt works.
 * Fallback order: createdAt → updatedAt → now.
 *
 * Usage (from payload-site):
 *   pnpm cms:backfill-case-published-at           # dry-run
 *   pnpm cms:backfill-case-published-at --apply  # persist
 */
import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')

type CaseDoc = {
  id: number | string
  slug?: string | null
  title?: string | null
  publishedAt?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

function isEmptyDate(value: unknown): boolean {
  if (value == null) return true
  return String(value).trim() === ''
}

async function run() {
  const payload = await getPayloadClient()
  let page = 1
  let hasMore = true
  let empty = 0
  let filled = 0
  let alreadySet = 0

  while (hasMore) {
    const result = await payload.find({
      collection: 'caseStudies',
      limit: 50,
      page,
      depth: 0,
      pagination: true,
      // Include nulls first so we can report the real gap.
      sort: 'publishedAt',
    })

    for (const raw of result.docs) {
      const doc = raw as CaseDoc
      if (!isEmptyDate(doc.publishedAt)) {
        alreadySet += 1
        continue
      }

      empty += 1
      const publishedAt = doc.createdAt || doc.updatedAt || new Date().toISOString()
      console.log(
        `${apply ? '[apply]' : '[dry-run]'} ${doc.slug || doc.id} publishedAt → ${publishedAt}`,
      )

      if (apply) {
        await payload.update({
          collection: 'caseStudies',
          id: doc.id as never,
          data: { publishedAt } as never,
          overrideAccess: true,
          context: { disableHooks: true, skipRevalidate: true },
        })
      }
      filled += 1
    }

    hasMore = Boolean(result.hasNextPage)
    page += 1
  }

  console.log(
    `\n[case-published-at] ${apply ? 'applied' : 'dry-run'}: empty=${empty} filled=${filled} alreadySet=${alreadySet}`,
  )

  if (apply) {
    const verify = await payload.find({
      collection: 'caseStudies',
      limit: 5,
      depth: 0,
      sort: '-publishedAt',
    })
    console.log('[case-published-at] top 5 by -publishedAt:')
    for (const raw of verify.docs) {
      const doc = raw as CaseDoc
      console.log(`  - ${doc.publishedAt || '(empty)'}  ${doc.slug || doc.title}`)
    }
    const stillEmpty = await payload.find({
      collection: 'caseStudies',
      where: { publishedAt: { exists: false } },
      limit: 1,
      depth: 0,
    })
    // Payload "exists: false" can miss empty strings; also check null via count of missing in a full scan.
    let remaining = stillEmpty.totalDocs || 0
    if (remaining === 0) {
      // Second pass: any blank string leftovers
      const all = await payload.find({ collection: 'caseStudies', limit: 1000, depth: 0 })
      remaining = (all.docs as CaseDoc[]).filter((d) => isEmptyDate(d.publishedAt)).length
    }
    console.log(`[case-published-at] remaining empty publishedAt: ${remaining}`)
    if (remaining > 0) process.exit(1)
  }

  await payload.db.destroy?.()
  process.exit(0)
}

run().catch((err) => {
  console.error('[case-published-at] failed', err)
  process.exit(1)
})
