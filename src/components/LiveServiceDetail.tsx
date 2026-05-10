'use client'

import { useLivePreview } from '@payloadcms/live-preview-react'

import { RenderBlocks } from '@/components/RenderBlocks'
import { InnerPageHero } from '@/components/site/InnerPageHero'

type ServiceDoc = {
  excerpt?: string | null
  layout?: unknown[] | null
  tag?: string | null
  title?: string | null
}

export function LiveServiceDetail({
  initialData,
  serverURL,
}: {
  initialData: ServiceDoc
  serverURL: string
}) {
  const { data } = useLivePreview<ServiceDoc>({ initialData, serverURL, depth: 2 })

  const title = data.title || 'Service'
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: title },
  ]

  return (
    <div className="cms-page-content">
      <InnerPageHero
        overlay="v5"
        backgroundType="image"
        image="/generic-banner.jpg"
        breadcrumbs={breadcrumbs}
        tag={data.tag || undefined}
        title="Enterprise-Grade"
        highlight={title}
        subtitle={data.excerpt || undefined}
        ctas={[
          { label: 'Start a Conversation', href: '/#contact', variant: 'v5-primary' },
          { label: 'View All Services', href: '/services', variant: 'v5-outline' },
        ]}
      />
      <RenderBlocks blocks={data.layout as any} />
    </div>
  )
}
