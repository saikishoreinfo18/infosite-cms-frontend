import type { CollectionConfig } from 'payload'

import { staffCollectionAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidateCaseStudyDeleteHook, revalidateCaseStudyHook } from '@/hooks/revalidateFrontend'

export const CaseStudies: CollectionConfig = {
  slug: 'caseStudies',
  access: staffCollectionAccess,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'industry', 'outcome', 'publishedAt'],
    hidden: hiddenFromBlogEditor,
  },
  hooks: {
    afterChange: [revalidateCaseStudyHook],
    afterDelete: [revalidateCaseStudyDeleteHook],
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
          basePath: 'case-studies',
        },
      },
    },
    { name: 'industry', type: 'text', required: true },
    { name: 'outcome', type: 'text', required: true },
    { name: 'client', type: 'text' },
    { name: 'publishedAt', type: 'date' },
    { name: 'excerpt', type: 'textarea', required: true },
    {
      name: 'content',
      type: 'richText',
      admin: {
        description:
          'Optional rich body with images, tables, and FAQ blocks. Shown below the executive summary when set.',
      },
    },
    { name: 'heroImage', type: 'relationship', relationTo: 'media' },
    { name: 'legacyImageUrl', type: 'text' },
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
