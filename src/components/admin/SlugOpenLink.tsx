import React from 'react'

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
}

export function SlugOpenLink(props: Props) {
  const slug = typeof props?.data?.slug === 'string' ? props.data.slug.replace(/^\/+/, '') : ''
  if (!slug) return <p style={{ margin: 0, color: '#7d8596' }}>Set slug to enable page link.</p>

  const rawBasePath = props?.field?.admin?.custom?.basePath
  const basePath = typeof rawBasePath === 'string' ? rawBasePath.replace(/^\/+|\/+$/g, '') : ''

  const base = (process.env.NEXT_PUBLIC_SERVER_URL || process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  )
  const href = basePath ? `${base}/${basePath}/${slug}` : `${base}/${slug}`

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: '#4ea1ff', textDecoration: 'underline' }}>
      Open Page
    </a>
  )
}
