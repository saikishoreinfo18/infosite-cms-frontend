import type { CollectionConfig } from 'payload'

import { mediaAccess } from '@/access/roles'
import { revalidateMediaDeleteHook, revalidateMediaHook } from '@/hooks/revalidateFrontend'
import { syncMediaPublicUrlHook } from '@/hooks/syncMediaPublicUrl'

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
    beforeChange: [syncMediaPublicUrlHook],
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
      index: true,
      admin: {
        hidden: true,
        description: 'Resolved public S3/CloudFront URL (synced from upload on save).',
      },
    },
    {
      name: 'publicMediaUrl',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: '@/components/admin/MediaPublicUrlField#MediaPublicUrlField',
        },
      },
    },
  ],
}
