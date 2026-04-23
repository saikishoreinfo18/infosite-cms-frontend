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
  ],
}
