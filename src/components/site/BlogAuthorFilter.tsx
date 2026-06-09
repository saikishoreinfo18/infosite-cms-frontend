'use client'

type AuthorOption = { slug: string; name: string }

export function BlogAuthorFilter({
  authors,
  activeSlug,
}: {
  authors: AuthorOption[]
  activeSlug?: string
}) {
  return (
    <div className="d-flex align-items-center gap-2 flex-wrap">
      <label htmlFor="blog-author-filter" className="text-white-50 small text-uppercase fw-bold mb-0">
        Author
      </label>
      <select
        id="blog-author-filter"
        className="form-select form-select-sm bg-transparent text-white border-secondary insights-toolbar-search"
        style={{ minWidth: '12rem' }}
        value={activeSlug || ''}
        onChange={(e) => {
          const slug = e.currentTarget.value
          window.location.href = slug ? `/blogs?author=${encodeURIComponent(slug)}` : '/blogs'
        }}
      >
        <option value="">All authors</option>
        {authors.map((author) => (
          <option key={author.slug} value={author.slug}>
            {author.name}
          </option>
        ))}
      </select>
    </div>
  )
}
