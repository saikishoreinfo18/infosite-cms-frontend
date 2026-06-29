import type { Field } from 'payload'

import { pageLayoutBlocks } from '../fields/blocks'

export const homeTabsField: Field = {
  type: 'tabs',
  tabs: [
    {
      label: 'Overview',
      fields: [{ name: 'title', type: 'text', defaultValue: 'Home' }],
    },
    {
      label: 'Main page body',
      description:
        'Optional WYSIWYG homepage body for normal rich text content.',
      fields: [
        {
          name: 'mainContent',
          type: 'richText',
          admin: {
            description:
              'Visual editor for regular rich text only. Homepage legacy/visual sections are managed from the Sections tab.',
          },
        },
      ],
    },
    {
      label: 'Sections (blocks)',
      description:
        'Composable homepage sections. Large legacy markup is split into separate HTML embed blocks here, one block per section. Order here is the render order. Scripts belong in public/legacy/js.',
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
      label: 'Unique IP & Accelerators',
      description:
        'Structured fields for the homepage Unique IP section. When accelerators are set, title, lead, and nav labels are patched at render time into the #unique-ip HTML embed.',
      fields: [
        { name: 'uniqueIpTitle', type: 'text', defaultValue: 'Unique IP & Accelerators' },
        {
          name: 'uniqueIpLead',
          type: 'textarea',
          defaultValue:
            'Driving business transformation with deeper insights and faster time-to-market.',
        },
        {
          name: 'uniqueIpAccelerators',
          type: 'array',
          labels: { singular: 'Accelerator', plural: 'Accelerators' },
          fields: [
            {
              name: 'key',
              type: 'text',
              required: true,
              admin: {
                description: 'Panel id suffix, e.g. clairai → ip-panel-clairai (must match existing HTML data-ip).',
              },
            },
            { name: 'label', type: 'text', required: true },
            { name: 'externalHref', type: 'text' },
            { name: 'image', type: 'upload', relationTo: 'media' },
            { name: 'description', type: 'textarea' },
          ],
        },
      ],
    },
  ],
}
