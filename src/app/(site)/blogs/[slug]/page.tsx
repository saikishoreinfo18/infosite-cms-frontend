import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LiveBlogPost } from '@/components/LiveBlogPost'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { getPublicServerURL } from '@/lib/publicServerUrl'

import type { BlogPost, Media } from '@/payload-types'

async function loadPost(slug: string): Promise<BlogPost | null> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'blogPosts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })
  return (result.docs[0] as BlogPost | undefined) ?? null
}

function pickOgImageUrl(post: BlogPost): string | undefined {
  const candidates: Array<number | Media | null | undefined> = [
    post.seo?.ogImage,
    post.seo?.twitterImage,
    post.featureImage,
    post.heroImage,
  ]
  for (const c of candidates) {
    if (c && typeof c === 'object') {
      const url = resolveMediaURL(c)
      if (url) return url
    }
  }
  return undefined
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await loadPost(slug)
  if (!post) return {}
  const seo = post.seo || {}
  const ogImageUrl = pickOgImageUrl(post)
  const title = seo.metaTitle || seo.title || post.title
  const description = seo.metaDescription || seo.description || post.excerpt || undefined
  return {
    title,
    description,
    alternates: seo.canonicalUrl ? { canonical: seo.canonicalUrl } : undefined,
    openGraph: {
      type: 'article',
      title: seo.ogTitle || title,
      description: seo.ogDescription || description,
      publishedTime: post.publishedAt || undefined,
      images: ogImageUrl ? [{ url: ogImageUrl }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.twitterTitle || seo.ogTitle || title,
      description: seo.twitterDescription || seo.ogDescription || description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  }
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await loadPost(slug)
  if (!post) notFound()

  return (
    <>
      <BodyPageClass className="resource-detail-page" />
      <LiveBlogPost initialData={post} serverURL={getPublicServerURL()} />
    </>
  )
}
