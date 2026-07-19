import { notFound } from 'next/navigation'

import { LiveWhitepaper } from '@/components/LiveWhitepaper'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { slugLookupCandidates } from '@/lib/slugify'

import type { Whitepaper } from '@/payload-types'

export const dynamic = 'force-dynamic'

export default async function WhitepaperDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()

  let item: Whitepaper | null = null
  for (const candidate of slugLookupCandidates(slug)) {
    const result = await payload.find({
      collection: 'whitepapers',
      where: { slug: { equals: candidate } },
      limit: 1,
      depth: 2,
    })
    if (result.docs[0]) {
      item = result.docs[0] as Whitepaper
      break
    }
  }
  if (!item) notFound()

  const related = await payload.find({
    collection: 'whitepapers',
    where: { slug: { not_equals: item.slug } },
    limit: 4,
    sort: '-publishedAt',
    depth: 0,
  })

  return (
    <>
      <BodyPageClass className="resource-detail-page" />
      <LiveWhitepaper
        initialData={item}
        relatedItems={related.docs}
        serverURL={getPublicServerURL()}
      />
    </>
  )
}
