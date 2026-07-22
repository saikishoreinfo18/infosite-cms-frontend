import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      className="container text-center text-white d-flex flex-column align-items-center justify-content-center"
      style={{
        // Fixed navbar (~72–88px) + breathing room; center the block in the viewport
        minHeight: 'calc(100vh - 6rem)',
        paddingTop: '7.5rem',
        paddingBottom: '4rem',
      }}
    >
      <p className="text-uppercase small text-white-50 mb-2" style={{ letterSpacing: '0.08em' }}>
        404
      </p>
      <h1 className="h3 mb-3">This page could not be found</h1>
      <p className="text-white-50 mb-4 mx-auto" style={{ maxWidth: '32rem' }}>
        The link may be outdated, or the page slug was changed in the CMS. Try the home page or
        blogs listing.
      </p>
      <div className="d-flex flex-wrap gap-3 justify-content-center">
        <Link href="/" className="v5-btn-outline text-decoration-none">
          Home
        </Link>
        <Link href="/blogs" className="v5-btn-outline text-decoration-none">
          Blogs
        </Link>
      </div>
    </div>
  )
}
