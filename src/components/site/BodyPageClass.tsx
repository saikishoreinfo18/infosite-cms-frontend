'use client'

import { useLayoutEffect } from 'react'

/**
 * Mirrors PHP `$body_class` on legacy pages. Legacy CSS under /legacy/css scopes to
 * `body.page-services-v5`, `body.page-servicedel-v5`, `body.page-databricks`, etc.
 */
export function BodyPageClass({ className }: { className: string }) {
  useLayoutEffect(() => {
    const classes = className.split(/\s+/).filter(Boolean)
    classes.forEach((c) => document.body.classList.add(c))
    return () => {
      classes.forEach((c) => document.body.classList.remove(c))
    }
  }, [className])

  return null
}
