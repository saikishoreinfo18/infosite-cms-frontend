import type { GlobalConfig } from 'payload'

import { staffGlobalAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidateLayoutGlobalHook } from '@/hooks/revalidateFrontend'
import {
  DEFAULT_GA4_MEASUREMENT_ID,
  DEFAULT_GOOGLE_SITE_VERIFICATION,
  DEFAULT_GTM_CONTAINER_ID,
} from '@/lib/siteAnalytics'

export const SiteSettingsGlobal: GlobalConfig = {
  slug: 'siteSettings',
  label: 'Site Settings',
  access: staffGlobalAccess,
  admin: {
    hidden: hiddenFromBlogEditor,
  },
  hooks: {
    afterChange: [revalidateLayoutGlobalHook],
  },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Info Services' },
    { name: 'siteUrl', type: 'text' },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Header logo (SVG or PNG recommended).' },
    },
    {
      name: 'logoAlt',
      type: 'text',
      defaultValue: 'Info Services',
      admin: { description: 'Alt text for the logo image.' },
    },
    {
      name: 'favicon',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Browser tab icon. If empty, the site uses `/legacy/images/logos/favicon.ico` (Info Services).',
      },
    },
    {
      name: 'theme',
      type: 'group',
      label: 'Site colors (CSS variables)',
      admin: { description: 'Hex colors applied site-wide. Header/footer can override in their own globals.' },
      fields: [
        {
          name: 'primary',
          type: 'text',
          defaultValue: '#0d6efd',
          admin: { description: 'Primary buttons / accents (hex).' },
        },
        {
          name: 'navbarBackground',
          type: 'text',
          defaultValue: '#05070d',
          admin: { description: 'Top navigation bar background (hex).' },
        },
        {
          name: 'navbarLink',
          type: 'text',
          defaultValue: '#ffffff',
          admin: { description: 'Nav link color (hex).' },
        },
        {
          name: 'pageBackground',
          type: 'text',
          defaultValue: '#05070d',
          admin: { description: 'Default page background behind content (hex).' },
        },
        {
          name: 'bodyText',
          type: 'text',
          defaultValue: '#e2e8f0',
          admin: { description: 'Default body text on dark sections (hex).' },
        },
      ],
    },
    {
      name: 'aiSearchEnabled',
      type: 'checkbox',
      label: 'Enable AI search',
      defaultValue: false,
      admin: {
        description:
          'When enabled, shows the homepage AI search section, the Ask AI launcher, and the chat modal. Disabled by default.',
      },
    },
    {
      name: 'customCss',
      type: 'textarea',
      admin: {
        description:
          'Optional raw CSS appended after theme variables (for advanced tweaks). Invalid CSS may break styling.',
      },
    },
    {
      name: 'defaultSEO',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'ogImage', type: 'relationship', relationTo: 'media' },
      ],
    },
    {
      name: 'analytics',
      type: 'group',
      label: 'Analytics & tracking',
      admin: {
        description: 'Google Analytics 4, Tag Manager, and Search Console verification. Changes apply site-wide after save.',
      },
      fields: [
        {
          name: 'enableGtm',
          type: 'checkbox',
          label: 'Enable Google Tag Manager',
          defaultValue: true,
        },
        {
          name: 'gtmContainerId',
          type: 'text',
          label: 'GTM container ID',
          defaultValue: DEFAULT_GTM_CONTAINER_ID,
          admin: { placeholder: 'GTM-XXXXXXX' },
        },
        {
          name: 'enableGa4',
          type: 'checkbox',
          label: 'Enable GA4 (gtag.js)',
          defaultValue: true,
          admin: {
            description: 'Disable if GA4 is loaded only through GTM to avoid duplicate hits.',
          },
        },
        {
          name: 'ga4MeasurementId',
          type: 'text',
          label: 'GA4 measurement ID',
          defaultValue: DEFAULT_GA4_MEASUREMENT_ID,
          admin: { placeholder: 'G-XXXXXXXXXX' },
        },
        {
          name: 'googleSiteVerification',
          type: 'text',
          label: 'Google Search Console verification',
          defaultValue: DEFAULT_GOOGLE_SITE_VERIFICATION,
          admin: {
            description: 'Meta tag content value (not the full HTML tag).',
          },
        },
      ],
    },
    {
      name: 'seoFiles',
      type: 'group',
      label: 'Sitemap, robots & LLMs',
      admin: {
        description: 'Controls /sitemap.xml, /robots.txt, and /llms.txt. Sitemap is generated automatically from CMS content.',
      },
      fields: [
        {
          name: 'sitemapEnabled',
          type: 'checkbox',
          label: 'Enable dynamic sitemap',
          defaultValue: true,
        },
        {
          name: 'robotsTxt',
          type: 'textarea',
          label: 'robots.txt body',
          admin: {
            rows: 10,
            description: 'Leave empty to use the default (allow public pages, block /admin and /api, include sitemap URL).',
          },
        },
        {
          name: 'llmsTxt',
          type: 'textarea',
          label: 'llms.txt body',
          admin: {
            rows: 14,
            description: 'Plain text served at /llms.txt for AI crawlers. Leave empty for a generated default.',
          },
        },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        { name: 'address', type: 'textarea' },
      ],
    },
  ],
}
