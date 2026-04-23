import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  upload: {
    imageSizes: [
      { name: 'card', width: 640, height: 360, fit: 'cover' },
      { name: 'thumb', width: 320, height: 320, fit: 'cover' },
    ],
    adminThumbnail: 'thumb',
    mimeTypes: ['image/*', 'video/*', 'application/pdf'],
  },
  admin: {
    useAsTitle: 'alt',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'textarea',
    },
    {
      name: 'legacyImageUrl',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Source URL this asset was imported from (e.g. Ghost CDN). Used to dedupe re-imports.',
      },
    },
  ],
}
