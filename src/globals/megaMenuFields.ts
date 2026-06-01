import type { Field } from 'payload'

const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  { name: 'href', type: 'text', required: true, admin: { description: 'Internal path (e.g. /ip-clair-ai) or full URL.' } },
]

const imageFields: Field[] = [
  {
    name: 'imagePath',
    type: 'text',
    admin: {
      description: 'Public path under /public (e.g. /figma-images/menu-logos/clair.png). Used when no upload is set.',
    },
  },
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    admin: { description: 'Optional uploaded logo. Overrides image path when set.' },
  },
]

export const megaMenuFields: Field[] = [
  {
    name: 'megaMenu',
    type: 'group',
    label: 'What we do — mega menu',
    admin: {
      description:
        'Controls the desktop mega menu and mobile “What we do” panel: capabilities, AI accelerators, and partner logos.',
    },
    fields: [
      {
        name: 'capabilitiesTitle',
        type: 'text',
        defaultValue: 'Capabilities',
      },
      {
        name: 'acceleratorsTitle',
        type: 'text',
        defaultValue: 'AI Accelerators',
      },
      {
        name: 'partnersTitle',
        type: 'text',
        defaultValue: 'Partnered With',
      },
      {
        name: 'capabilityColumns',
        type: 'array',
        label: 'Capability columns',
        admin: { description: 'Two columns in the mega menu left panel. Each column contains grouped links.' },
        fields: [
          {
            name: 'groups',
            type: 'array',
            fields: [
              { name: 'title', type: 'text', required: true },
              {
                name: 'links',
                type: 'array',
                fields: linkFields,
              },
            ],
          },
        ],
      },
      {
        name: 'accelerators',
        type: 'array',
        label: 'AI Accelerators',
        admin: { description: 'Logo cards shown in the mega menu right panel and mobile chip list.' },
        fields: [{ name: 'label', type: 'text', required: true }, { name: 'href', type: 'text', required: true }, ...imageFields],
      },
      {
        name: 'partners',
        type: 'array',
        label: 'Partners',
        admin: { description: 'Partner logo row beneath the mega menu.' },
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'href', type: 'text', required: true },
          ...imageFields,
          {
            name: 'isSvg',
            type: 'checkbox',
            admin: { description: 'Apply SVG sizing class (optional).' },
          },
        ],
      },
    ],
  },
]
