'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'

import { slugify, slugifyPath } from '@/lib/slugify'

type Props = {
  data?: {
    slug?: unknown
  }
  field?: {
    admin?: {
      custom?: {
        basePath?: unknown
      }
    }
  }
  path?: string
}

function readSlugValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function resolveSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }
  return (
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.PAYLOAD_PUBLIC_SERVER_URL ||
    'http://localhost:3000'
  ).replace(/\/+$/, '')
}

/**
 * Admin "Open Page" link that tracks the live slug field value
 * (so updates after edit/save are reflected immediately).
 */
export function SlugOpenLink(props: Props) {
  const formSlug = useFormFields(([fields]) => {
    const value = fields?.slug?.value
    return readSlugValue(value)
  })

  const fallbackSlug = readSlugValue(props?.data?.slug)
  const rawSlug = (formSlug || fallbackSlug).replace(/^\/+/, '')

  const rawBasePath = props?.field?.admin?.custom?.basePath
  const basePath = typeof rawBasePath === 'string' ? rawBasePath.replace(/^\/+|\/+$/g, '') : ''

  // Segment collections (blogs, etc.) vs path-style page slugs.
  const slug = basePath ? slugify(rawSlug) : slugifyPath(rawSlug) || ''

  if (!slug) {
    return <p style={{ margin: 0, color: '#7d8596' }}>Set slug to enable page link.</p>
  }

  const base = resolveSiteOrigin()
  const href = basePath ? `${base}/${basePath}/${slug}` : `${base}/${slug}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: '#4ea1ff', textDecoration: 'underline' }}
      title={href}
    >
      Open Page
    </a>
  )
}
