import type { CollectionConfig } from 'payload'

import { mediaAccess } from '@/access/roles'
import { revalidateMediaDeleteHook, revalidateMediaHook } from '@/hooks/revalidateFrontend'

export const Media: CollectionConfig = {
  slug: 'media',
  access: mediaAccess,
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
    group: 'Blog',
  },
  hooks: {
    afterChange: [revalidateMediaHook],
    afterDelete: [revalidateMediaDeleteHook],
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
      label: 'Public Media URL (S3)',
      index: true,
      admin: {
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
