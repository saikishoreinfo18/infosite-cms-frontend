import type { CollectionBeforeChangeHook } from 'payload'

import { slugify, slugifyPath } from '@/lib/slugify'

type Mode = 'segment' | 'path'

/**
 * beforeChange hook: normalize `data.slug` on create/update.
 * - segment: "test blog" → "test-blog"
 * - path: "Capability/AI ML" → "capability/ai-ml"
 */
export function createNormalizeSlugHook(mode: Mode = 'segment'): CollectionBeforeChangeHook {
  return ({ data }) => {
    if (!data || typeof data.slug !== 'string') return data

    const normalized = mode === 'path' ? slugifyPath(data.slug) : slugify(data.slug)
    if (normalized) data.slug = normalized
    return data
  }
}

export const normalizeSegmentSlugHook = createNormalizeSlugHook('segment')
export const normalizePathSlugHook = createNormalizeSlugHook('path')
