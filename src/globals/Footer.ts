import type { GlobalConfig } from 'payload'

import { staffGlobalAccess, hiddenFromBlogEditor } from '@/access/roles'
import { revalidateLayoutGlobalHook } from '@/hooks/revalidateFrontend'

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
      label: 'Contact & locations section',
      fields: [
        { name: 'eyebrow', type: 'text', defaultValue: 'GET IN TOUCH' },
        {
          name: 'title',
          type: 'text',
          defaultValue: 'Start a Conversation',
          required: true,
        },
        {
          name: 'highlight',
          type: 'text',
          defaultValue: 'Impact.',
        },
        {
          name: 'description',
          type: 'textarea',
          defaultValue:
            'Ready to accelerate your digital transformation? Our experts are here to help you navigate the future.',
        },
        {
          name: 'details',
          type: 'array',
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
            "Enabling clients' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms.",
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
