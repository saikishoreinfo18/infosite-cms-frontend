import type { CollectionConfig } from 'payload'

import { adminOnlyField, usersAccess } from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    // Extend session/token lifetime to avoid immediate cookie expiry on clients
    // with clock skew and to stabilize admin login on HTTP demo environments.
    tokenExpiration: 60 * 60 * 24 * 7,
  },
  admin: {
    useAsTitle: 'email',
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: usersAccess,
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Blog Editor', value: 'blogEditor' },
      ],
      required: true,
      access: {
        update: adminOnlyField,
      },
    },
  ],
}
