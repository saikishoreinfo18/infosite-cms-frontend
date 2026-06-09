import type { BlogAuthor, BlogPost } from '@/payload-types'

function normalizeName(value: unknown): string {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

function linkedAuthor(post: BlogPost): BlogAuthor | null {
  const authors = (post.authors || []) as Array<number | BlogAuthor>
  const first = authors.find((author) => author != null && typeof author === 'object') as
    | BlogAuthor
    | undefined
  return first || null
}

/** Prefer legacy `author` text matched against the author catalog; ignore stale relationships. */
export function resolveBlogPostAuthor(
  post: BlogPost,
  authorCatalog: BlogAuthor[] = [],
): BlogAuthor | null {
  const authorText = String(post.author || '').trim()
  const linked = linkedAuthor(post)

  if (authorText && authorCatalog.length) {
    const byName = authorCatalog.find(
      (author) => normalizeName(author.name) === normalizeName(authorText),
    )
    if (byName) return byName
  }

  if (linked && authorText && normalizeName(linked.name) === normalizeName(authorText)) {
    return linked
  }

  if (authorText) {
    return { name: authorText } as BlogAuthor
  }

  return linked
}
