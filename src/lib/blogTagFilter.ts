import type { Where } from 'payload'

import type { BlogTag } from '@/payload-types'

export function buildPublishedPostsByTagWhere(tag: Pick<BlogTag, 'slug'>): Where {
  const slug = String(tag.slug || '').trim()
  return {
    and: [{ status: { equals: 'published' } }, { 'tags.slug': { equals: slug } }],
  }
}

export function buildPublishedPostsByTagIdsWhere(tagIds: Array<number | string>): Where {
  const ids = tagIds.filter((id) => id != null && id !== '')
  return {
    and: [{ status: { equals: 'published' } }, { tags: { in: ids } }],
  }
}

export function resolveBlogTagIds(tags: unknown): number[] {
  if (!Array.isArray(tags)) return []
  return tags
    .map((tag) => {
      if (typeof tag === 'number') return tag
      if (typeof tag === 'string' && /^\d+$/.test(tag)) return Number(tag)
      if (tag && typeof tag === 'object' && 'id' in tag) {
        const id = (tag as { id?: unknown }).id
        if (typeof id === 'number') return id
        if (typeof id === 'string' && /^\d+$/.test(id)) return Number(id)
      }
      return null
    })
    .filter((id): id is number => id != null)
}
