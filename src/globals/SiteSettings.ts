import type { GlobalConfig } from 'payload'

import { staffGlobalAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidateLayoutGlobalHook } from '@/hooks/revalidateFrontend'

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
