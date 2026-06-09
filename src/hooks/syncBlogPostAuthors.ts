import type { CollectionBeforeChangeHook } from 'payload'

type AuthorDoc = { id: number | string; name?: string | null }

function normalizeName(value: unknown): string {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

/** Link `authors` from legacy `author` text when the relationship is empty or stale. */
export const syncBlogPostAuthorsHook: CollectionBeforeChangeHook = async ({ data, req, originalDoc }) => {
  const authorText = String(data?.author ?? originalDoc?.author ?? '').trim()
  const incomingAuthors = Array.isArray(data?.authors) ? data.authors : undefined
  const existingAuthors = Array.isArray(originalDoc?.authors) ? originalDoc.authors : []
  const authorsToKeep =
    incomingAuthors !== undefined
      ? incomingAuthors
      : existingAuthors.length
        ? existingAuthors
        : []

  const authorTextChanged =
    Boolean(authorText) &&
    normalizeName(authorText) !== normalizeName(originalDoc?.author)

  if (!authorText) {
    return data
  }

  if (authorsToKeep.length > 0 && !authorTextChanged && incomingAuthors === undefined) {
    return data
  }

  const authors = await req.payload.find({
    collection: 'blogAuthors',
    limit: 50,
    depth: 0,
  })

  const normalized = normalizeName(authorText)
  const match =
    (authors.docs as AuthorDoc[]).find((doc) => normalizeName(doc.name) === normalized) ||
    (authors.docs as AuthorDoc[]).find((doc) => {
      const name = normalizeName(doc.name)
      return name && (normalized.includes(name) || name.includes(normalized))
    })

  if (!match) return data

  return {
    ...data,
    authors: [match.id],
  }
}
