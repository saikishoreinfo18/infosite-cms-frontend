import type { Field } from 'payload'

import { homeLayoutBlocks } from '../fields/homeBlocks'

export const homeTabsField: Field = {
  type: 'tabs',
  tabs: [
    {
      label: 'Overview',
      fields: [
        { name: 'title', type: 'text', defaultValue: 'Home' },
        {
          name: 'seo',
          type: 'group',
          fields: [
            { name: 'title', type: 'text' },
            { name: 'description', type: 'textarea' },
            { name: 'canonicalUrl', type: 'text', admin: { description: 'Generated as /. Leave as-is for automatic dev/prod domains, or enter a full https:// URL to override.' } },
            { name: 'ogImage', type: 'relationship', relationTo: 'media' },
            { name: 'noIndex', type: 'checkbox', defaultValue: false },
          ],
        },
      ],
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
        'Composable homepage sections. Use home-specific blocks from /layout-components (homeHero, homeUniqueIp, etc.). Legacy htmlEmbed is still available for rollback.',
      fields: [
        {
          name: 'layout',
          type: 'blocks',
          blocks: homeLayoutBlocks,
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
        'Optional overrides for Unique IP when using the homeUniqueIp block with empty accelerators, or legacy htmlEmbed patching.',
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
