import type { CollectionConfig } from 'payload'

import { pageTabsField } from './pageTabsFields'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'pageType', 'updatedAt'],
    livePreview: {
      url: ({ data }) => {
        const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
        const slug = typeof data?.slug === 'string' ? data.slug.replace(/^\/+/, '') : ''
        return slug ? `${base}/${slug}` : base
      },
    },
  },
  fields: [pageTabsField],
}
