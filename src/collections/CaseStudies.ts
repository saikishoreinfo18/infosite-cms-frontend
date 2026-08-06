import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { staffCollectionAccess, hiddenFromBlogEditor } from '@/access/roles'
import { normalizeSegmentSlugHook } from '@/hooks/normalizeSlug'
import { revalidateCaseStudyDeleteHook, revalidateCaseStudyHook } from '@/hooks/revalidateFrontend'

/** Keep listing order stable: archive/home queries sort by -publishedAt. */
const ensureCaseStudyPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const next = data?.publishedAt
  if (next != null && String(next).trim() !== '') return data
  const fallback =
    originalDoc?.publishedAt ||
    originalDoc?.createdAt ||
    data?.createdAt ||
    new Date().toISOString()
  return { ...data, publishedAt: fallback }
}

export const CaseStudies: CollectionConfig = {
  slug: 'caseStudies',
  access: staffCollectionAccess,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'industry', 'outcome', 'publishedAt'],
    defaultSort: '-publishedAt',
    hidden: hiddenFromBlogEditor,
  },
  hooks: {
    beforeChange: [normalizeSegmentSlugHook, ensureCaseStudyPublishedAt],
    afterChange: [revalidateCaseStudyHook],
    afterDelete: [revalidateCaseStudyDeleteHook],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL slug. Spaces become hyphens on save (e.g. "My Case Study" → "my-case-study").',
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
          basePath: 'case-studies',
        },
      },
    },
    { name: 'industry', type: 'text', required: true },
    { name: 'outcome', type: 'text', required: true },
    { name: 'client', type: 'text' },
    {
      name: 'publishedAt',
      label: 'Published At',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
        description:
          'Controls case study archive order (newest first). Auto-filled from Created At when left empty.',
      },
    },
    { name: 'excerpt', type: 'textarea', required: true },
    {
      name: 'content',
      type: 'richText',
      admin: {
        description:
          'Optional rich body with images, tables, and FAQ blocks. Shown below the executive summary when set.',
      },
    },
    {
      name: 'pdf',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Optional PDF download for this case study (shown in sidebar when set).',
      },
    },
    {
      name: 'heroImage',
      label: 'Uploaded Image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Upload or select a Media image. If set, this image is used before the Legacy Image URL.',
      },
    },
    {
      name: 'legacyImageUrl',
      label: 'Legacy Image URL',
      type: 'text',
      admin: {
        description:
          'Optional pasted image URL/path. Existing imported values stay here and are used when no Uploaded Image is selected.',
      },
    },
    {
      name: 'legacyHtmlPath',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    { name: 'background', type: 'textarea' },
    { name: 'challenge', type: 'textarea' },
    { name: 'strategy', type: 'textarea' },
    { name: 'solutionOverview', type: 'textarea' },
    { name: 'resiliency', type: 'textarea' },
    {
      name: 'testimonial',
      type: 'group',
      fields: [
        { name: 'quote', type: 'textarea' },
        { name: 'author', type: 'text' },
        { name: 'role', type: 'text' },
      ],
    },
    { name: 'jsonLd', type: 'textarea' },
    {
      name: 'results',
      type: 'array',
      fields: [{ name: 'result', type: 'text', required: true }],
    },
    {
      name: 'awsServices',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
  ],
}
