import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { staffCollectionAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidatePageDeleteHook, revalidatePageHook } from '@/hooks/revalidateFrontend'
import { normalizeContentSlug } from '@/lib/revalidateSite'
import { canonicalRoutes } from '@/lib/canonicalUrl'
import { assignCollectionCanonicalUrl } from '@/hooks/assignCanonicalUrl'

import { pageTabsField } from './pageTabsFields'

const normalizePageSlugHook: CollectionBeforeChangeHook = ({ data }) => {
  if (typeof data?.slug === 'string') {
    const normalized = normalizeContentSlug(data.slug)
    if (normalized) data.slug = normalized
  }
  return data
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  access: staffCollectionAccess,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'pageType', 'updatedAt'],
    hidden: hiddenFromBlogEditor,
    livePreview: {
      url: ({ data }) => {
        const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
        const slug = typeof data?.slug === 'string' ? data.slug.replace(/^\/+/, '') : ''
        return slug ? `${base}/${slug}` : base
      },
    },
  },
  hooks: {
    beforeChange: [normalizePageSlugHook, assignCollectionCanonicalUrl(canonicalRoutes.page)],
    afterChange: [revalidatePageHook],
    afterDelete: [revalidatePageDeleteHook],
  },
  fields: [pageTabsField],
}
