import { getPublicServerURL } from '@/lib/publicServerUrl'
import { defaultLlmsTxt, resolveSeoFileSettings } from '@/lib/siteAnalytics'
import { getSiteSettings } from '@/lib/siteSettings'

export const revalidate = 300

export async function GET() {
  const settings = await getSiteSettings()
  const { llmsTxt } = resolveSeoFileSettings(settings)
  const siteUrl =
    (typeof settings?.siteUrl === 'string' && settings.siteUrl.trim()) || getPublicServerURL()
  const siteName = (typeof settings?.siteName === 'string' && settings.siteName.trim()) || 'Info Services'
  const body = llmsTxt || defaultLlmsTxt(siteUrl, siteName)

  return new Response(`${body.trim()}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}
