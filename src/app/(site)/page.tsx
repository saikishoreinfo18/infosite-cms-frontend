import type { Metadata } from 'next'
import Script from 'next/script'

import { LiveCMSBlocks } from '@/components/LiveCMSBlocks'
import { HomeVideoModal } from '@/components/site/HomeVideoModal'
import { HomeUniqueIpBridge } from '@/components/site/HomeUniqueIpBridge'
import { resolveAiSearchEnabled } from '@/lib/aiSearch'
import { withDynamicHomeSections } from '@/lib/dynamicHomeSections'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { getSiteSettings } from '@/lib/siteSettings'
import { canonicalRoutes, resolveCanonicalUrl } from '@/lib/canonicalUrl'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const [home, siteSettings] = await Promise.all([
    getPayloadClient().then((payload) => payload.findGlobal({ slug: 'homePage', depth: 1 })).catch(() => null),
    getSiteSettings(),
  ])
  const seo = (home as { seo?: { title?: string; description?: string; canonicalUrl?: string; noIndex?: boolean } } | null)
    ?.seo || {}
  const siteName = (siteSettings?.siteName as string) || 'Info Services'
  // Next.js title templates only apply to child segments, not a page co-located with its layout
  // (i.e. the "/" index route) — so the "| SiteName" suffix must be built here explicitly.
  return {
    title: seo.title ? `${seo.title} | ${siteName}` : undefined,
    description: seo.description,
    alternates: { canonical: resolveCanonicalUrl(seo.canonicalUrl, canonicalRoutes.home()) },
    robots: seo.noIndex ? { index: false, follow: false } : undefined,
  }
}

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [home, siteSettings] = await Promise.all([
    payload.findGlobal({ slug: 'homePage', depth: 2 }).catch(() => null),
    getSiteSettings(),
  ])
  const aiSearchEnabled = resolveAiSearchEnabled(siteSettings)
  const homeWithBlog = home
    ? await withDynamicHomeSections(home as unknown as Record<string, unknown>, payload as never)
    : null
  if (!homeWithBlog) {
    return (
      <div className="container py-5 text-white">
        <h1 className="h3">Home Page is not configured</h1>
        <p className="text-white-50">
          Open the admin → Globals → <strong>Home Page</strong>, then run <code>pnpm run seed:legacy</code> if you
          need the default layout.
        </p>
      </div>
    )
  }

  const layout = Array.isArray(homeWithBlog.layout) ? homeWithBlog.layout : []
  const needsUniqueIpScript = layout.some((block) => {
    if (!block || typeof block !== 'object') return false
    const row = block as { blockType?: string; html?: string }
    if (row.blockType === 'homeUniqueIp') return true
    if (row.blockType === 'htmlEmbed' && typeof row.html === 'string') {
      return row.html.includes('id="unique-ip"') || row.html.includes("id='unique-ip'")
    }
    return false
  })

  return (
    <>
      <LiveCMSBlocks
        initialData={homeWithBlog}
        serverURL={getPublicServerURL()}
        aiSearchEnabled={aiSearchEnabled}
        layoutContext="home"
      />
      <HomeVideoModal />
      {needsUniqueIpScript ? (
        <>
          <HomeUniqueIpBridge />
          <Script src="/legacy/js/home-unique-ip.js" strategy="afterInteractive" />
        </>
      ) : null}
    </>
  )
}
