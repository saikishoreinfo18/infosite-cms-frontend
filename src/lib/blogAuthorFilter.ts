import type { Where } from 'payload'

import type { BlogAuthor } from '@/payload-types'

/** Match posts by authors relationship and legacy free-text author field. */
export function buildPublishedPostsByAuthorWhere(author: Pick<BlogAuthor, 'slug' | 'name'>): Where {
  const name = String(author.name || '').trim()
  const slug = String(author.slug || '').trim()

  const clauses: Where[] = [{ 'authors.slug': { equals: slug } }]
  if (name) {
    clauses.push({ author: { equals: name } })
  }

  return {
    and: [{ status: { equals: 'published' } }, { or: clauses }],
  }
}

export function buildPublishedPostsByAuthorSlugWhere(authorSlug: string, authorName?: string): Where {
  const slug = authorSlug.trim()
  const name = (authorName || '').trim()

  const clauses: Where[] = [{ 'authors.slug': { equals: slug } }]
  if (name) {
    clauses.push({ author: { equals: name } })
  }

  return {
    and: [{ status: { equals: 'published' } }, { or: clauses }],
  }
}
