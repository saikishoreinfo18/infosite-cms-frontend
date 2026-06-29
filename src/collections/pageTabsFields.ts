import type { Field } from 'payload'

import { pageLayoutBlocks } from '../fields/blocks'
import { ckeditorHtmlField } from '../fields/ckeditorHtmlField'

const seoFields: Field[] = [
  { name: 'title', type: 'text' },
  { name: 'description', type: 'textarea' },
  { name: 'canonicalUrl', type: 'text' },
  { name: 'ogImage', type: 'relationship', relationTo: 'media' },
  { name: 'noIndex', type: 'checkbox', defaultValue: false },
]

/** Shared admin tabs: meta, Lexical body editor, optional layout blocks. */
export const pageTabsField: Field = {
  type: 'tabs',
  tabs: [
    {
      label: 'Meta & URL',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          admin: {
            description:
              'URL segment without a leading slash (e.g. who-we-are → /who-we-are). Leading/trailing slashes are stripped on save.',
          },
        },
        {
          name: 'openPageLink',
          type: 'ui',
          admin: {
            condition: (_data, siblingData) => Boolean((siblingData as { slug?: unknown })?.slug),
            components: {
              Field: '@/components/admin/SlugOpenLink#SlugOpenLink',
            },
          },
        },
        {
          name: 'pageType',
          type: 'select',
          defaultValue: 'marketing',
          options: ['marketing', 'partner', 'about', 'careers', 'ip'],
          required: true,
        },
        {
          name: 'seo',
          type: 'group',
          fields: seoFields,
        },
        {
          name: 'jsonLd',
          type: 'textarea',
          admin: {
            rows: 10,
            description:
              'Optional structured SEO schema (JSON-LD). This is raw JSON text by design; page sections are edited in the "Main page body" and "Sections (blocks)" tabs.',
          },
        },
        {
          name: 'legacySourcePath',
          type: 'text',
          admin: {
            readOnly: true,
            description: 'Legacy route/path used as migration source reference.',
          },
        },
      ],
    },
    {
      label: 'Main page body',
      description:
        'Primary WYSIWYG content (headings, paragraphs, lists, links). Use this for the long narrative that lived as raw HTML in PHP below the hero.',
      fields: [
        ckeditorHtmlField({
          name: 'mainContent',
          editorHeight: 520,
          admin: {
            description:
              'HTML editor for the main page body. Use source view when preserving legacy section classes or custom markup.',
          },
        }),
      ],
    },
    {
      label: 'Sections (blocks)',
      description: 'Optional structured sections: hero, cards, FAQ, etc. Hero blocks render first; then Main body; then remaining blocks.',
      fields: [
        {
          name: 'layout',
          type: 'blocks',
          blocks: pageLayoutBlocks,
          required: false,
          minRows: 0,
          admin: {
            initCollapsed: true,
          },
        },
      ],
    },
    {
      label: 'Dynamic Feeds',
      description:
        'Optional dynamic inner-page sections using latest content from collections. Useful for service-detail style Client Impact, Industry Focus, and Knowledge Hub.',
      fields: [
        {
          name: 'dynamicSections',
          type: 'group',
          fields: [
            { name: 'clientImpactEnabled', type: 'checkbox', defaultValue: true },
            { name: 'clientImpactTitle', type: 'text', defaultValue: 'Client Impact' },
            { name: 'clientImpactCtaLabel', type: 'text', defaultValue: 'View All Case Studies' },
            { name: 'clientImpactCtaHref', type: 'text', defaultValue: '/case-studies' },
            {
              name: 'caseStudyFilterBy',
              type: 'select',
              defaultValue: 'none',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Industry', value: 'industry' },
                { label: 'Outcome', value: 'outcome' },
                { label: 'Title contains', value: 'title' },
              ],
            },
            { name: 'caseStudyFilterValue', type: 'text' },

            { name: 'industryFocusEnabled', type: 'checkbox', defaultValue: true },
            {
              name: 'industryFocusUseCmsContent',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'When enabled, the Industry solutions HTML block in Layout is shown as-is instead of being replaced with dynamic case-study content.',
              },
            },
            {
              name: 'approachUseCmsContent',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'When enabled, Our Approach / capability navigator HTML in Layout is preserved. Disables dynamic navigator injection for this page.',
              },
            },
            {
              name: 'capabilitiesPortfolioMode',
              type: 'select',
              defaultValue: 'auto',
              options: [
                { label: 'Auto (from capability pages)', value: 'auto' },
                { label: 'Manual (use saved portfolio HTML)', value: 'manual' },
              ],
              admin: {
                description:
                  'Capabilities page only (/capabilities). Auto rebuilds the portfolio grid from child capability pages; Manual keeps your saved HTML embed.',
              },
            },
            { name: 'industryFocusTitle', type: 'text', defaultValue: 'Industry Focus' },
            { name: 'industryFocusSubtitle', type: 'text', defaultValue: 'Tailored Solutions' },
            { name: 'industryPanelTag', type: 'text', defaultValue: 'Industry blueprint' },
            {
              name: 'industryPanelTitle',
              type: 'text',
              defaultValue: 'Tailored solutions aligned to business outcomes',
            },
            {
              name: 'industryPanelLead',
              type: 'textarea',
              defaultValue: 'Use the tabs above to view sector-specific focus areas and implementation themes.',
            },
            {
              name: 'industryPanelBullets',
              type: 'textarea',
              admin: {
                rows: 4,
                description: 'One bullet per line (up to 4 shown in the industry blueprint panel).',
              },
            },
            { name: 'industryCtaLabel', type: 'text', defaultValue: 'Explore All Industries' },
            { name: 'industryCtaHref', type: 'text', defaultValue: '/industries' },
            {
              name: 'industryFilterBy',
              type: 'select',
              defaultValue: 'none',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Industry', value: 'industry' },
                { label: 'Outcome', value: 'outcome' },
                { label: 'Title contains', value: 'title' },
              ],
            },
            { name: 'industryFilterValue', type: 'text' },

            { name: 'knowledgeHubEnabled', type: 'checkbox', defaultValue: true },
            { name: 'knowledgeHubTitle', type: 'text', defaultValue: 'Latest blogs and expert perspectives' },
            { name: 'knowledgeHubCtaLabel', type: 'text', defaultValue: 'All Articles' },
            { name: 'knowledgeHubCtaHref', type: 'text', defaultValue: '/blogs' },
            {
              name: 'knowledgeHubTags',
              type: 'relationship',
              relationTo: 'blogTags',
              hasMany: true,
              admin: {
                description:
                  'Optional blog topics for this page. When set, the Knowledge Hub shows published posts matching any selected tag; when empty, latest published posts are shown.',
              },
            },
            {
              name: 'knowledgeHubFilterBy',
              type: 'select',
              defaultValue: 'none',
              admin: {
                description: 'Legacy text filter — used only when Knowledge Hub tags above are empty.',
              },
              options: [
                { label: 'None', value: 'none' },
                { label: 'Category', value: 'category' },
                { label: 'Tag slug', value: 'tagSlug' },
                { label: 'Title contains', value: 'title' },
              ],
            },
            {
              name: 'knowledgeHubFilterValue',
              type: 'text',
              admin: {
                description: 'Legacy filter value — used only when Knowledge Hub tags above are empty.',
              },
            },
          ],
        },
      ],
    },
  ],
}
