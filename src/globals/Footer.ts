import type { GlobalConfig } from 'payload'

import {
  FOOTER_HQ_ADDRESS_LINE,
  GLOBAL_LOCATIONS_LINE,
  defaultGlobalHubEntries,
} from '@/lib/contactLocations'
import { staffGlobalAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidateLayoutGlobalHook } from '@/hooks/revalidateFrontend'

const defaultGlobalHubs = defaultGlobalHubEntries()

export const FooterGlobal: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  access: staffGlobalAccess,
  admin: {
    hidden: hiddenFromBlogEditor,
  },
  hooks: {
    afterChange: [revalidateLayoutGlobalHook],
  },
  fields: [
    {
      name: 'contactSection',
      type: 'group',
      label: 'Get in touch section',
      admin: {
        description: 'Site-wide block above the footer (heading, global hubs, and contact form).',
      },
      fields: [
        { name: 'eyebrow', type: 'text', defaultValue: 'GET IN TOUCH' },
        {
          name: 'title',
          type: 'text',
          defaultValue: 'Start a Conversation',
          required: true,
          admin: { description: 'Main heading — first line.' },
        },
        {
          name: 'titleSubline',
          type: 'text',
          defaultValue: 'that Drive',
          admin: { description: 'Second line of the heading, shown before the highlighted word.' },
        },
        {
          name: 'highlight',
          type: 'text',
          defaultValue: 'Impact',
          admin: { description: 'Highlighted word at the end of the heading (accent color).' },
        },
        {
          name: 'highlightColor',
          type: 'text',
          defaultValue: '#3B96FF',
          admin: { description: 'Hex color for the highlighted heading word.' },
        },
        {
          name: 'description',
          type: 'textarea',
          defaultValue:
            'Ready to accelerate your digital transformation? Our experts are here to help you navigate the future.',
        },
        {
          name: 'hubsTitle',
          type: 'text',
          defaultValue: 'Global Hubs',
          admin: { description: 'Label above the office / hub list.' },
        },
        {
          name: 'hubs',
          type: 'array',
          label: 'Global hubs',
          defaultValue: defaultGlobalHubs,
          admin: {
            description: 'Office locations shown in the grid. Add an optional link path to make a hub clickable.',
          },
          fields: [
            { name: 'label', type: 'text', required: true },
            {
              name: 'href',
              type: 'text',
              admin: {
                description: 'Optional path (e.g. /us/detroit). Leave empty for plain text.',
              },
            },
          ],
        },
        {
          name: 'details',
          type: 'array',
          admin: {
            description: 'Optional contact details (e.g. HQ address used in the footer Contact column).',
          },
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
            {
              name: 'icon',
              type: 'text',
              admin: { description: 'Bootstrap icon class, e.g. bi bi-envelope-fill' },
            },
          ],
        },
        {
          name: 'contactColumnAddress',
          type: 'textarea',
          defaultValue: FOOTER_HQ_ADDRESS_LINE,
          admin: {
            description: 'Address text shown in the footer when a link column is titled "Contact".',
          },
        },
        {
          name: 'form',
          type: 'group',
          fields: [
            { name: 'enabled', type: 'checkbox', defaultValue: true },
            { name: 'submitLabel', type: 'text', defaultValue: 'Send Message' },
          ],
        },
      ],
    },
    {
      name: 'brand',
      type: 'group',
      label: 'Footer brand block',
      fields: [
        {
          name: 'description',
          type: 'textarea',
          defaultValue:
            "A Women-Owned Minority Business Enterprise enabling clients' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms.",
        },
        {
          name: 'locationsTitle',
          type: 'text',
          defaultValue: 'Global Locations',
          admin: { description: 'Label above the locations summary in the footer brand column.' },
        },
        {
          name: 'locations',
          type: 'textarea',
          defaultValue: GLOBAL_LOCATIONS_LINE,
          admin: {
            description: 'One-line summary of office locations (shown under Global Locations).',
          },
        },
      ],
    },
    {
      name: 'appearance',
      type: 'group',
      label: 'Footer appearance',
      fields: [
        {
          name: 'background',
          type: 'text',
          defaultValue: '#02040a',
          admin: { description: 'Footer background (hex).' },
        },
        {
          name: 'borderTop',
          type: 'text',
          defaultValue: 'rgba(255,255,255,0.08)',
          admin: { description: 'Top border (CSS color).' },
        },
        {
          name: 'headingColor',
          type: 'text',
          defaultValue: '#ffffff',
          admin: { description: 'Column titles (hex).' },
        },
        {
          name: 'linkColor',
          type: 'text',
          defaultValue: '#e2e8f0',
          admin: { description: 'Footer links (hex).' },
        },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
        {
          name: 'icon',
          type: 'text',
          admin: { description: 'Bootstrap icon class, e.g. bi bi-linkedin' },
        },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
    },
  ],
}
