import type { CollectionConfig } from 'payload'

import { pageLayoutBlocks } from '../fields/blocks'

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    {
      name: 'openPageLink',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/SlugOpenLink#SlugOpenLink',
        },
        custom: {
          basePath: 'services',
        },
      },
    },
    { name: 'tag', type: 'text' },
    { name: 'excerpt', type: 'textarea' },
    { name: 'heroImage', type: 'relationship', relationTo: 'media' },
    {
      name: 'stats',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
    {
      name: 'subServices',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'icon', type: 'text' },
        { name: 'stat', type: 'text' },
      ],
    },
    {
      name: 'layout',
      type: 'blocks',
      blocks: pageLayoutBlocks,
    },
    { name: 'jsonLd', type: 'textarea' },
  ],
}
