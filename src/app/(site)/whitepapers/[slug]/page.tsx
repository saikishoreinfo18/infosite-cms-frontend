import { notFound } from 'next/navigation'

import { LiveWhitepaper } from '@/components/LiveWhitepaper'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'

export default async function WhitepaperDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'whitepapers',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })
  const item = result.docs[0]
  if (!item) notFound()

  const related = await payload.find({
    collection: 'whitepapers',
    where: { slug: { not_equals: slug } },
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
