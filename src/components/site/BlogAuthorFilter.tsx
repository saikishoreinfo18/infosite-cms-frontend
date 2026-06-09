'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

type AuthorOption = { slug: string; name: string }

export function BlogAuthorFilter({
  authors,
  activeSlug,
}: {
  authors: AuthorOption[]
  activeSlug?: string
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const activeAuthor = authors.find((author) => author.slug === activeSlug)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="insights-author-filter filter-group" ref={rootRef}>
      <span className="filter-label" id={`${menuId}-label`}>
        Author
      </span>
      <div className="insights-author-filter__control">
        <button
          type="button"
          className="insights-author-filter__trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${menuId}-label`}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="insights-author-filter__value text-truncate">
            {activeAuthor?.name || 'All authors'}
          </span>
          <i className={`bi bi-chevron-down insights-author-filter__chevron${open ? ' is-open' : ''}`} aria-hidden="true" />
        </button>

        {open ? (
          <ul className="insights-author-filter__menu" role="listbox" aria-labelledby={`${menuId}-label`}>
            <li role="option" aria-selected={!activeSlug}>
              <Link
                href="/blogs"
                className={`insights-author-filter__option${!activeSlug ? ' is-active' : ''}`}
                onClick={() => setOpen(false)}
              >
                All authors
              </Link>
            </li>
            {authors.map((author) => {
              const isActive = author.slug === activeSlug
              return (
                <li key={author.slug} role="option" aria-selected={isActive}>
                  <Link
                    href={`/blogs?author=${encodeURIComponent(author.slug)}`}
                    className={`insights-author-filter__option${isActive ? ' is-active' : ''}`}
                    onClick={() => setOpen(false)}
                  >
                    {author.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
