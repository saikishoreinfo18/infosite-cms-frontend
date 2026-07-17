import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { BlogPostCard } from '@/components/site/BlogPostCard'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { canonicalRoutes, resolveCanonicalUrl } from '@/lib/canonicalUrl'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { slugLookupCandidates } from '@/lib/slugify'

import type { BlogAuthor, BlogPost, BlogTag } from '@/payload-types'

export const dynamic = 'force-dynamic'

async function loadAuthorCatalog(): Promise<BlogAuthor[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'blogAuthors',
    limit: 200,
    depth: 0,
  })
  return result.docs as BlogAuthor[]
}

const POSTS_PER_PAGE = 12

async function loadTag(slug: string): Promise<BlogTag | null> {
  const payload = await getPayloadClient()
  for (const candidate of slugLookupCandidates(slug)) {
    const result = await payload.find({
      collection: 'blogTags',
      where: { slug: { equals: candidate } },
      limit: 1,
      depth: 1,
    })
    const doc = result.docs[0] as BlogTag | undefined
    if (doc) return doc
  }
  return null
}

async function loadPostsForTag(slug: string, page: number) {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'blogPosts',
    where: {
      and: [{ status: { equals: 'published' } }, { 'tags.slug': { equals: slug } }],
    },
    limit: POSTS_PER_PAGE,
    page,
    sort: '-publishedAt',
    depth: 2,
  })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const tag = await loadTag(slug)
  if (!tag) return {}
  const seo = tag.seo || {}
  return {
    title: seo.metaTitle || `#${tag.name} — Insights`,
    description: seo.metaDescription || tag.description || undefined,
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonicalUrl, canonicalRoutes.blogTag(tag.slug)),
    },
    openGraph: {
      title: seo.ogTitle || seo.metaTitle || `#${tag.name}`,
      description: seo.ogDescription || seo.metaDescription || tag.description || undefined,
      images: resolveMediaURL(seo.ogImage || tag.featureImage || undefined)
        ? [{ url: resolveMediaURL(seo.ogImage || tag.featureImage || undefined)! }]
        : undefined,
    },
  }
}

export default async function BlogTagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { slug } = await params
  const { page: pageParam } = await searchParams
  const tag = await loadTag(slug)
  if (!tag) notFound()

  const page = Math.max(1, Number(pageParam) || 1)
  const [posts, authorCatalog] = await Promise.all([
    loadPostsForTag(slug, page),
    loadAuthorCatalog(),
  ])
  const currentPage = posts.page || 1
  const totalPages = posts.totalPages || 1
  const basePath = `/blogs/tag/${encodeURIComponent(slug)}`
  const pageQuery = (n: number) => `${basePath}?page=${n}`

  return (
    <>
      <BodyPageClass className="insights-page" />
      <InnerPageHero
        overlay="v5"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Insights', href: '/blogs' },
          { label: `#${tag.name}` },
        ]}
        tag="Topic"
        title={`#${tag.name}`}
        subtitle={tag.description || 'Every post tagged with this topic.'}
      />
      <section className="insights-main-section py-5">
        <div className="container">
          {posts.docs.length === 0 ? (
            <p className="text-white-50">No posts under this topic yet.</p>
          ) : (
            <div className="row g-4">
              {(posts.docs as BlogPost[]).map((post) => (
                <div key={post.id} className="col-md-6 col-lg-4 d-flex">
                  <BlogPostCard post={post} authorCatalog={authorCatalog} />
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 ? (
            <nav className="blog-pagination mt-5 d-flex justify-content-center gap-2" aria-label="Pagination">
              {currentPage > 1 ? (
                <Link href={pageQuery(currentPage - 1)} className="v5-btn-outline text-decoration-none">
                  Previous
                </Link>
              ) : null}
              <span className="align-self-center text-white-50">
                Page {currentPage} of {totalPages}
              </span>
              {currentPage < totalPages ? (
                <Link href={pageQuery(currentPage + 1)} className="v5-btn-outline text-decoration-none">
                  Next
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </section>
    </>
  )
}
