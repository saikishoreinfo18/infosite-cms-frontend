import type { CollectionConfig } from 'payload'

import { blogRelatedAccess, hiddenFromBlogEditor } from '@/access/roles'
import { normalizeSegmentSlugHook } from '@/hooks/normalizeSlug'
import { revalidateBlogTagDeleteHook, revalidateBlogTagHook } from '@/hooks/revalidateFrontend'

export const BlogTags: CollectionConfig = {
  slug: 'blogTags',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'visibility', 'updatedAt'],
    group: 'Blog',
    hidden: hiddenFromBlogEditor,
  },
  access: blogRelatedAccess,
  hooks: {
    beforeChange: [normalizeSegmentSlugHook],
    afterChange: [revalidateBlogTagHook],
    afterDelete: [revalidateBlogTagDeleteHook],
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
        description: 'URL slug. Spaces become hyphens on save (e.g. "Artificial Intelligence" → "artificial-intelligence").',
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
          basePath: 'blogs/tag',
        },
      },
    },
    { name: 'description', type: 'textarea' },
    { name: 'featureImage', type: 'relationship', relationTo: 'media' },
    {
      name: 'visibility',
      type: 'select',
      defaultValue: 'public',
      options: [
        { label: 'Public', value: 'public' },
        { label: 'Internal', value: 'internal' },
      ],
    },
    { name: 'accentColor', type: 'text' },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'metaTitle', type: 'text' },
        { name: 'metaDescription', type: 'textarea' },
        { name: 'canonicalUrl', type: 'text' },
        { name: 'ogTitle', type: 'text' },
        { name: 'ogDescription', type: 'textarea' },
        { name: 'ogImage', type: 'relationship', relationTo: 'media' },
        { name: 'twitterTitle', type: 'text' },
        { name: 'twitterDescription', type: 'textarea' },
        { name: 'twitterImage', type: 'relationship', relationTo: 'media' },
      ],
    },
    {
      name: 'legacyGhostId',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
