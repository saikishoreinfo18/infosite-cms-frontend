import type { GlobalConfig } from 'payload'

import { staffGlobalAccess, hiddenFromBlogEditor } from '@/access/roles'

import { revalidateLayoutGlobalHook } from '@/hooks/revalidateFrontend'

import { megaMenuFields } from './megaMenuFields'

export const NavigationGlobal: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  access: staffGlobalAccess,
  admin: {
    hidden: hiddenFromBlogEditor,
  },
  hooks: {
    afterChange: [revalidateLayoutGlobalHook],
  },
  fields: [
    {
      name: 'appearance',
      type: 'group',
      label: 'Header bar (optional overrides)',
      admin: {
        description:
          'Leave blank to use colors from Site Settings → theme. Set here to override only the header.',
      },
      fields: [
        {
          name: 'navbarBackground',
          type: 'text',
          admin: { description: 'Override navbar background (hex).' },
        },
        {
          name: 'navbarLink',
          type: 'text',
          admin: { description: 'Override nav link color (hex).' },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Top navigation links',
      admin: {
        description:
          'Controls main header destinations (Who we are, What we do, Industries, Careers, Insights) and the Insights submenu (Blogs, Whitepapers, Case Studies). Match labels like “Who We Are”, “Blogs”, etc.',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'headerCTA',
      type: 'group',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text' },
      ],
    },
    ...megaMenuFields,
  ],
}
