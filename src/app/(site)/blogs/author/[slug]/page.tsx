import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { BlogPostCard } from '@/components/site/BlogPostCard'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { buildPublishedPostsByAuthorWhere } from '@/lib/blogAuthorFilter'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { slugLookupCandidates } from '@/lib/slugify'

import type { BlogAuthor, BlogPost } from '@/payload-types'

export const dynamic = 'force-dynamic'

const POSTS_PER_PAGE = 12

async function loadAuthorCatalog(): Promise<BlogAuthor[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'blogAuthors',
    limit: 200,
    depth: 0,
  })
  return result.docs as BlogAuthor[]
}

async function loadAuthor(slug: string): Promise<BlogAuthor | null> {
  const payload = await getPayloadClient()
  for (const candidate of slugLookupCandidates(slug)) {
    const result = await payload.find({
      collection: 'blogAuthors',
      where: { slug: { equals: candidate } },
      limit: 1,
      depth: 1,
    })
    const doc = result.docs[0] as BlogAuthor | undefined
    if (doc) return doc
  }
  return null
}

async function loadPostsForAuthor(author: BlogAuthor, page: number) {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'blogPosts',
    where: buildPublishedPostsByAuthorWhere(author),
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
  const author = await loadAuthor(slug)
  if (!author) return {}
  return {
    title: author.metaTitle || `${author.name} — Insights`,
    description: author.metaDescription || author.bio || undefined,
    openGraph: {
      title: author.metaTitle || author.name,
      description: author.metaDescription || author.bio || undefined,
      images: resolveMediaURL(author.profileImage || author.coverImage || undefined)
        ? [{ url: resolveMediaURL(author.profileImage || author.coverImage || undefined)! }]
        : undefined,
    },
  }
}

export default async function BlogAuthorPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { slug } = await params
  const { page: pageParam } = await searchParams
  const author = await loadAuthor(slug)
  if (!author) notFound()

  const page = Math.max(1, Number(pageParam) || 1)
  const [posts, authorCatalog] = await Promise.all([
    loadPostsForAuthor(author, page),
    loadAuthorCatalog(),
  ])
  const currentPage = posts.page || 1
  const totalPages = posts.totalPages || 1
  const basePath = `/blogs/author/${encodeURIComponent(slug)}`
  const pageQuery = (n: number) => `${basePath}?page=${n}`

  const profileUrl = resolveMediaURL(author.profileImage || undefined)

  return (
    <>
      <BodyPageClass className="insights-page" />
      <InnerPageHero
        overlay="v5"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Insights', href: '/blogs' },
          { label: author.name },
        ]}
        tag="Author"
        title={author.name}
        subtitle={author.bio || 'All posts by this author.'}
      />
      <section className="insights-main-section py-5">
        <div className="container">
          {profileUrl ? (
            <div className="d-flex align-items-center gap-3 mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profileUrl}
                alt={author.name}
                width={72}
                height={72}
                style={{ borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <h2 className="h5 text-white mb-1">{author.name}</h2>
                {author.location ? <p className="small text-white-50 mb-0">{author.location}</p> : null}
              </div>
            </div>
          ) : null}

          {posts.docs.length === 0 ? (
            <p className="text-white-50">No posts by this author yet.</p>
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
