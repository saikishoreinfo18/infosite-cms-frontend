import type { CollectionBeforeChangeHook } from 'payload'

import { resolveAssetUrl } from '@/lib/mediaUrl'

/** Keep legacyImageUrl aligned with the upload URL for importers and admin display. */
export const syncMediaPublicUrlHook: CollectionBeforeChangeHook = async ({ data }) => {
  const uploadUrl = typeof data?.url === 'string' ? data.url.trim() : ''
  if (!uploadUrl) return data

  const resolved = resolveAssetUrl(uploadUrl) || uploadUrl
  if (data.legacyImageUrl !== resolved) {
    data.legacyImageUrl = resolved
  }

  return data
}
