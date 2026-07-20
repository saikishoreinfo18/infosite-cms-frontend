import type { Access, FieldAccess, PayloadRequest } from 'payload'

import type { User } from '@/payload-types'

export type AppUserRole = User['role']

type AdminAccess = ({ req }: { req: PayloadRequest }) => boolean

export function getUserRole(user: unknown): AppUserRole | undefined {
  if (!user || typeof user !== 'object') return undefined
  return (user as User & { role?: AppUserRole }).role ?? undefined
}

/** Hide CMS areas blog editors cannot use (nav + routes). */
export function hiddenFromBlogEditor({ user }: { user: unknown }): boolean {
  return isBlogEditor(user)
}

export function isAdmin(user: unknown): boolean {
  return getUserRole(user) === 'admin'
}

export function isEditor(user: unknown): boolean {
  return getUserRole(user) === 'editor'
}

export function isBlogEditor(user: unknown): boolean {
  return getUserRole(user) === 'blogEditor'
}

/** Admin or editor — full CMS access except user management (admin-only). */
export function isStaff(user: unknown): boolean {
  const role = getUserRole(user)
  return role === 'admin' || role === 'editor'
}

export function isBlogEditorOrStaff(user: unknown): boolean {
  return isStaff(user) || isBlogEditor(user)
}

/** Public read for the marketing site API. */
export const publicRead: Access = () => true

export const adminOnly: Access = ({ req: { user } }) => isAdmin(user)

export const staffOnly: Access = ({ req: { user } }) => isStaff(user)

export const staffOrBlogEditor: Access = ({ req: { user } }) => isBlogEditorOrStaff(user)

export const staffOrBlogEditorAdmin: AdminAccess = ({ req: { user } }) => isBlogEditorOrStaff(user)

export const staffOnlyAdmin: AdminAccess = ({ req: { user } }) => isStaff(user)

export const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user)

export const staffCollectionAccess = {
  read: publicRead,
  create: staffOnly,
  update: staffOnly,
  delete: staffOnly,
  admin: staffOnlyAdmin,
}

/** Anonymous visitors only see published posts; staff/blog editors see all. */
export const publishedBlogPostsRead: Access = ({ req: { user } }) => {
  if (isBlogEditorOrStaff(user)) return true
  return { status: { equals: 'published' } }
}

export const blogPostsAccess = {
  read: publishedBlogPostsRead,
  create: staffOrBlogEditor,
  update: staffOrBlogEditor,
  delete: staffOnly,
  admin: staffOrBlogEditorAdmin,
}

/** Read-only in admin for relationship pickers; staff manage tags/authors. */
export const blogRelatedAccess = {
  read: publicRead,
  create: staffOnly,
  update: staffOnly,
  delete: staffOnly,
  admin: staffOnlyAdmin,
}

/** Blog editors can browse/upload media for blog feature images. */
export const mediaAccess = {
  read: publicRead,
  create: staffOrBlogEditor,
  update: staffOnly,
  delete: staffOnly,
  admin: staffOrBlogEditorAdmin,
}

export const usersAccess = {
  admin: ({ req: { user } }: { req: PayloadRequest }) => Boolean(user),
  read: ({ req: { user } }: { req: PayloadRequest }) => {
    if (!user) return false
    if (isAdmin(user)) return true
    return { id: { equals: user.id } }
  },
  create: adminOnly,
  update: ({ req: { user }, id }: { req: PayloadRequest; id?: string | number }) => {
    if (!user) return false
    if (isAdmin(user)) return true
    return String(user.id) === String(id)
  },
  delete: adminOnly,
}

export const staffGlobalAccess = {
  read: publicRead,
  update: staffOnly,
}
