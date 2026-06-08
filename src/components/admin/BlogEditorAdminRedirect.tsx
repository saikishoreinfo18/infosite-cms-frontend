'use client'

import { useAuth } from '@payloadcms/ui'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

const BLOG_EDITOR_HOME = '/admin/collections/blog-posts'

/** Send blog editors straight to Blog Posts instead of the full CMS dashboard. */
export function BlogEditorAdminRedirect() {
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (user?.role !== 'blogEditor') return

    const path = (pathname || '').replace(/\/+$/, '') || '/admin'
    if (path === '/admin') {
      router.replace(BLOG_EDITOR_HOME)
    }
  }, [user, pathname, router])

  return null
}
