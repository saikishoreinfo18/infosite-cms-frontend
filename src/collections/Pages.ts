import type { CollectionConfig } from 'payload'

import { staffCollectionAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidatePageDeleteHook, revalidatePageHook } from '@/hooks/revalidateFrontend'

import { pageTabsField } from './pageTabsFields'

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
    afterChange: [revalidatePageHook],
    afterDelete: [revalidatePageDeleteHook],
  },
  fields: [pageTabsField],
}
