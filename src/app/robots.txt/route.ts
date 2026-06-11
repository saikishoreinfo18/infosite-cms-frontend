import { getPublicServerURL } from '@/lib/publicServerUrl'
import { defaultRobotsTxt, resolveSeoFileSettings } from '@/lib/siteAnalytics'
import { getSiteSettings } from '@/lib/siteSettings'

export const revalidate = 300

export async function GET() {
  const settings = await getSiteSettings()
  const { robotsTxt } = resolveSeoFileSettings(settings)
  const siteUrl =
    (typeof settings?.siteUrl === 'string' && settings.siteUrl.trim()) || getPublicServerURL()
  const body = robotsTxt || defaultRobotsTxt(siteUrl)

  return new Response(`${body.trim()}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}
