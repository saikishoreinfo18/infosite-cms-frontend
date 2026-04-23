import Script from 'next/script'

import { LiveCMSBlocks } from '@/components/LiveCMSBlocks'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'

export default async function HomePage() {
  const payload = await getPayloadClient()
  const home = await payload.findGlobal({ slug: 'homePage', depth: 2 }).catch(() => null)
  if (!home) {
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
      <LiveCMSBlocks initialData={home} serverURL={getPublicServerURL()} />
      <Script src="/legacy/js/home-unique-ip.js" strategy="afterInteractive" />
    </>
  )
}
