import type { CollectionConfig } from 'payload'

import { blogRelatedAccess, hiddenFromBlogEditor } from '@/access/roles'
import { normalizeSegmentSlugHook } from '@/hooks/normalizeSlug'
import { revalidateBlogAuthorDeleteHook, revalidateBlogAuthorHook } from '@/hooks/revalidateFrontend'

export const BlogAuthors: CollectionConfig = {
  slug: 'blogAuthors',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'email', 'updatedAt'],
    group: 'Blog',
    hidden: hiddenFromBlogEditor,
  },
  access: blogRelatedAccess,
  hooks: {
    beforeChange: [normalizeSegmentSlugHook],
    afterChange: [revalidateBlogAuthorHook],
    afterDelete: [revalidateBlogAuthorDeleteHook],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'URL slug. Spaces become hyphens on save (e.g. "Jane Doe" → "jane-doe").',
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
          basePath: 'blogs/author',
        },
      },
    },
    { name: 'email', type: 'email' },
    { name: 'bio', type: 'textarea' },
    { name: 'profileImage', type: 'relationship', relationTo: 'media' },
    { name: 'coverImage', type: 'relationship', relationTo: 'media' },
    { name: 'website', type: 'text' },
    { name: 'twitter', type: 'text' },
    { name: 'facebook', type: 'text' },
    { name: 'location', type: 'text' },
    { name: 'metaTitle', type: 'text' },
    { name: 'metaDescription', type: 'textarea' },
    {
      name: 'legacyGhostId',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
