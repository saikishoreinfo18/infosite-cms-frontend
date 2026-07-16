import type { CollectionConfig } from 'payload'

import { staffCollectionAccess, hiddenFromBlogEditor } from '@/access/roles'
import { normalizeSegmentSlugHook } from '@/hooks/normalizeSlug'
import { revalidateWhitepaperDeleteHook, revalidateWhitepaperHook } from '@/hooks/revalidateFrontend'

export const Whitepapers: CollectionConfig = {
  slug: 'whitepapers',
  access: staffCollectionAccess,
  admin: {
    useAsTitle: 'title',
    hidden: hiddenFromBlogEditor,
  },
  hooks: {
    beforeChange: [normalizeSegmentSlugHook],
    afterChange: [revalidateWhitepaperHook],
    afterDelete: [revalidateWhitepaperDeleteHook],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL slug. Spaces become hyphens on save (e.g. "Cloud Data Lake" → "cloud-data-lake").',
      },
    },
    {
      name: 'openPageLink',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/SlugOpenLink#SlugOpenLink',
        },
        custom: {
          basePath: 'whitepapers',
        },
      },
    },
    { name: 'topic', type: 'text', required: true },
    { name: 'excerpt', type: 'textarea', required: true },
    { name: 'author', type: 'text' },
    { name: 'publishedAt', type: 'date' },
    { name: 'heroImage', type: 'relationship', relationTo: 'media' },
    { name: 'legacyImageUrl', type: 'text' },
    { name: 'pdf', type: 'relationship', relationTo: 'media' },
    { name: 'content', type: 'richText' },
    { name: 'jsonLd', type: 'textarea' },
  ],
}
