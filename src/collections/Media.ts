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
        label: 'Public Media URL (S3)',
        position: 'sidebar',
        readOnly: true,
        description: 'Resolved public S3/CloudFront URL for this file (from upload `url`).',
        components: {
          Field: '@/components/admin/MediaPublicUrlField#MediaPublicUrlField',
        },
      },
    },
  ],
}
