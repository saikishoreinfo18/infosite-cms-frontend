import Script from 'next/script'

import { LiveCMSBlocks } from '@/components/LiveCMSBlocks'
import { HomeVideoModal } from '@/components/site/HomeVideoModal'
import { HomeUniqueIpBridge } from '@/components/site/HomeUniqueIpBridge'
import { resolveAiSearchEnabled } from '@/lib/aiSearch'
import { withDynamicHomeSections } from '@/lib/dynamicHomeSections'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { getSiteSettings } from '@/lib/siteSettings'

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

  return (
    <>
      <LiveCMSBlocks
        initialData={homeWithBlog}
        serverURL={getPublicServerURL()}
        aiSearchEnabled={aiSearchEnabled}
      />
      <HomeVideoModal />
      <HomeUniqueIpBridge />
      <Script src="/legacy/js/home-unique-ip.js" strategy="afterInteractive" />
    </>
  )
}
