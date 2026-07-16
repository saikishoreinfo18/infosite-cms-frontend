import type { CollectionConfig } from 'payload'

import { blogPostsAccess } from '@/access/roles'
import { normalizeSegmentSlugHook } from '@/hooks/normalizeSlug'
import { revalidateBlogPostDeleteHook, revalidateBlogPostHook } from '@/hooks/revalidateFrontend'
import { syncBlogPostAuthorsHook } from '@/hooks/syncBlogPostAuthors'
import { assignCollectionCanonicalUrl } from '@/hooks/assignCanonicalUrl'
import { canonicalRoutes } from '@/lib/canonicalUrl'

export const BlogPosts: CollectionConfig = {
  slug: 'blogPosts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'authors', 'status', 'publishedAt'],
    listSearchableFields: ['title', 'slug', 'author'],
    group: 'Blog',
  },
  access: blogPostsAccess,
  hooks: {
    beforeChange: [normalizeSegmentSlugHook, syncBlogPostAuthorsHook],
    afterChange: [revalidateBlogPostHook],
    afterDelete: [revalidateBlogPostDeleteHook],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'URL slug. Spaces and special characters are converted on save (e.g. "test blog" → "test-blog").',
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
          basePath: 'blogs',
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'published',
      options: [
        { label: 'Published', value: 'published' },
        { label: 'Draft', value: 'draft' },
      ],
      index: true,
    },
    {
      /** Legacy single-string category kept for transitional components. Populated with the primary tag name at import/save time. */
      name: 'category',
      type: 'text',
      admin: {
        description: 'Deprecated — derived from primary tag. Prefer the tags relationship.',
      },
    },
    { name: 'excerpt', type: 'textarea' },
    {
      /** Preferred featureImage going forward. `heroImage` is kept for one release as back-compat. */
      name: 'featureImage',
      type: 'relationship',
      relationTo: 'media',
    },
    {
      name: 'heroImage',
      type: 'relationship',
      relationTo: 'media',
      admin: {
        description: 'Deprecated — use featureImage.',
      },
    },
    { name: 'legacyImageUrl', type: 'text', admin: { description: 'Deprecated.' } },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description:
          'Publication date shown on the blog listing and post header. Edit this to correct imported or migrated dates.',
      },
    },
    { name: 'readingTime', type: 'number', admin: { description: 'Minutes, derived from plaintext word count.' } },
    {
      name: 'authors',
      type: 'relationship',
      relationTo: 'blogAuthors',
      hasMany: true,
    },
    {
      /** Deprecated free-text fallback. Will be removed once frontend reads from authors relationship. */
      name: 'author',
      type: 'text',
      admin: {
        description: 'Deprecated — use authors relationship.',
      },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'blogTags',
      hasMany: true,
    },
    {
      name: 'content',
      type: 'richText',
      required: false,
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'metaTitle', type: 'text' },
        { name: 'metaDescription', type: 'textarea' },
        { name: 'canonicalUrl', type: 'text', admin: { description: 'Generated from the blog URL. Leave as-is for automatic dev/prod domains, or enter a full https:// URL to override.' } },
        { name: 'featureImageAlt', type: 'text' },
        { name: 'featureImageCaption', type: 'text' },
        { name: 'ogTitle', type: 'text' },
        { name: 'ogDescription', type: 'textarea' },
        { name: 'ogImage', type: 'relationship', relationTo: 'media' },
        { name: 'twitterTitle', type: 'text' },
        { name: 'twitterDescription', type: 'textarea' },
        { name: 'twitterImage', type: 'relationship', relationTo: 'media' },
        {
          /** Legacy — older callers expect seo.title / seo.description. */
          name: 'title',
          type: 'text',
          admin: {
            description: 'Deprecated — use metaTitle.',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          admin: {
            description: 'Deprecated — use metaDescription.',
          },
        },
      ],
    },
    { name: 'codeInjectionHead', type: 'textarea', admin: { description: 'Raw HTML injected into <head>.' } },
    { name: 'codeInjectionFoot', type: 'textarea', admin: { description: 'Raw HTML injected before </body>.' } },
    {
      name: 'legacyGhostId',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'legacyCanonicalPath',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Original Ghost canonical path (for redirect generation).',
      },
    },
  ],
}
