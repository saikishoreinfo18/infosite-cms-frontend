/**
 * Backfill blogPosts.authors from the legacy author text field.
 * Run after Ghost import or manual author renames: pnpm cms:sync-blog-authors
 */
import { getPayloadClient } from '@/lib/payload'

function normalizeName(value: unknown): string {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

async function run() {
  const payload = await getPayloadClient()
  const authors = await payload.find({
    collection: 'blogAuthors',
    limit: 200,
    depth: 0,
  })

  const authorByName = new Map<string, number | string>()
  for (const doc of authors.docs as Array<{ id: number | string; name?: string }>) {
    const key = normalizeName(doc.name)
    if (key) authorByName.set(key, doc.id)
  }

  const posts = await payload.find({
    collection: 'blogPosts',
    limit: 2000,
    depth: 0,
  })

  const authorNameById = new Map<string, string>()
  for (const doc of authors.docs as Array<{ id: number | string; name?: string }>) {
    authorNameById.set(String(doc.id), normalizeName(doc.name))
  }

  let updated = 0
  let skipped = 0
  let unmatched = 0

  for (const post of posts.docs as Array<{
    id: number | string
    title?: string
    author?: string | null
    authors?: Array<number | string> | null
  }>) {
    const authorText = String(post.author || '').trim()
    if (!authorText) {
      skipped += 1
      continue
    }

    const targetId = authorByName.get(normalizeName(authorText))
    if (!targetId) {
      unmatched += 1
      console.warn(`[sync-blog-authors] no author match for "${authorText}" — ${post.title || post.id}`)
      continue
    }

    const current = Array.isArray(post.authors) ? post.authors : []
    const alreadyCorrect =
      current.length === 1 &&
      String(current[0]) === String(targetId) &&
      authorNameById.get(String(current[0])) === normalizeName(authorText)

    if (alreadyCorrect) {
      skipped += 1
      continue
    }

    await payload.update({
      collection: 'blogPosts',
      id: post.id as never,
      data: { authors: [targetId] } as never,
    })
    updated += 1
    console.log(`[sync-blog-authors] linked "${authorText}" → post ${post.id}`)
  }

  console.log(
    `[sync-blog-authors] done — updated=${updated} skipped=${skipped} unmatched=${unmatched} total=${posts.docs.length}`,
  )
  process.exit(0)
}

void run().catch((error) => {
  console.error('[sync-blog-authors] failed', error)
  process.exit(1)
})
