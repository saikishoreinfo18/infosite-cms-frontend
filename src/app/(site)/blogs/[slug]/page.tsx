import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import { isBlogEditorOrStaff } from '@/access/roles'
import { LiveBlogPost } from '@/components/LiveBlogPost'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { canonicalRoutes, resolveCanonicalUrl } from '@/lib/canonicalUrl'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { slugLookupCandidates } from '@/lib/slugify'

import type { BlogAuthor, BlogPost, Media, User } from '@/payload-types'

/**
 * CMS-edited slugs change often. Avoid sticky ISR 404s when Open Page / old links
 * are hit before revalidation completes.
 */
export const dynamic = 'force-dynamic'

async function getAuthUser(): Promise<User | null> {
  try {
    const payload = await getPayloadClient()
    const { user } = await payload.auth({ headers: await headers() })
    return (user as User | null) ?? null
  } catch {
    return null
  }
}

async function loadAuthorCatalog(): Promise<BlogAuthor[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'blogAuthors',
    limit: 200,
    depth: 0,
  })
  return result.docs as BlogAuthor[]
}

/**
 * Public: published only (via access + where).
 * Admin / editor / blogEditor (cookie session): drafts allowed for CMS "Open" preview.
 */
async function loadPost(slug: string, user: User | null): Promise<BlogPost | null> {
  const payload = await getPayloadClient()
  const candidates = slugLookupCandidates(slug)
  const allowDraftPreview = isBlogEditorOrStaff(user)

  for (const candidate of candidates) {
    const result = await payload.find({
      collection: 'blogPosts',
      where: allowDraftPreview
        ? { slug: { equals: candidate } }
        : {
            and: [{ slug: { equals: candidate } }, { status: { equals: 'published' } }],
          },
      limit: 1,
      depth: 2,
      user: user ?? undefined,
      overrideAccess: false,
    })
    const doc = result.docs[0] as BlogPost | undefined
    if (doc) return doc
  }

  return null
}

async function loadRelatedPosts(current: BlogPost): Promise<BlogPost[]> {
  const payload = await getPayloadClient()
  const currentTagIds = ((current.tags || []) as Array<number | { id?: number | string }>)
    .map((t) => (typeof t === 'object' ? t.id : t))
    .filter(Boolean)

  const baseQuery = {
    collection: 'blogPosts' as const,
    limit: 8,
    depth: 1,
    sort: '-publishedAt',
    overrideAccess: false,
  }

  if (currentTagIds.length) {
    const related = await payload.find({
      ...baseQuery,
      where: {
        and: [
          { slug: { not_equals: current.slug } },
          { status: { equals: 'published' } },
          { tags: { in: currentTagIds as Array<number | string> } },
        ],
      },
    })
    if (related.docs.length >= 4) return related.docs.slice(0, 6) as BlogPost[]
  }

  const latest = await payload.find({
    ...baseQuery,
    where: {
      and: [{ slug: { not_equals: current.slug } }, { status: { equals: 'published' } }],
    },
  })
  return latest.docs.slice(0, 6) as BlogPost[]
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
  const user = await getAuthUser()
  const post = await loadPost(slug, user)
  if (!post) return {}
  const seo = post.seo || {}
  const ogImageUrl = pickOgImageUrl(post)
  const title = seo.metaTitle || seo.title || post.title
  const description = seo.metaDescription || seo.description || post.excerpt || undefined
  const robots =
    post.status !== 'published' ? ({ index: false, follow: false } as const) : undefined
  return {
    title: post.status !== 'published' ? `[Draft] ${title}` : title,
    description,
    robots,
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonicalUrl, canonicalRoutes.blogPost(post.slug)),
    },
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
  const user = await getAuthUser()
  const post = await loadPost(slug, user)
  if (!post) notFound()
  const [relatedItems, authorCatalog] = await Promise.all([
    loadRelatedPosts(post),
    loadAuthorCatalog(),
  ])

  return (
    <>
      <BodyPageClass className="resource-detail-page" />
      <LiveBlogPost
        initialData={post}
        relatedItems={relatedItems}
        serverURL={getPublicServerURL()}
        authorCatalog={authorCatalog}
      />
    </>
  )
}
