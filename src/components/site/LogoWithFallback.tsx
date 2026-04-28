'use client'

import { useState } from 'react'

type Props = {
  src: string
  fallbackSrc: string
  alt: string
  className?: string
}

export function LogoWithFallback({ src, fallbackSrc, alt, className }: Props) {
  const [resolvedSrc, setResolvedSrc] = useState(src)

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={resolvedSrc}
      alt={alt}
      onError={(event) => {
        if (resolvedSrc !== fallbackSrc) {
          setResolvedSrc(fallbackSrc)
          return
        }
        event.currentTarget.onerror = null
      }}
    />
  )
}
