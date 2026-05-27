import { cache } from 'react'

import { getPayloadClient } from '@/lib/payload'

export const getSiteSettings = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'siteSettings', depth: 2 }).catch(() => null)
})
