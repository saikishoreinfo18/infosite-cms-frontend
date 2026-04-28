import { notFound } from 'next/navigation'
import Script from 'next/script'

import { LiveServiceDetail } from '@/components/LiveServiceDetail'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'services',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  const service = result.docs[0]
  if (!service) notFound()

  return (
    <>
      <BodyPageClass className="page-servicedel-v5 theme-v2-page" />
      <LiveServiceDetail initialData={service} serverURL={getPublicServerURL()} />
      <Script src="/legacy/js/service-tabs.js" strategy="afterInteractive" />
    </>
  )
}
