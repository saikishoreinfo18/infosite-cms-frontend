import type { MetadataRoute } from 'next'

import { buildSitemapEntries } from '@/lib/buildSitemapEntries'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { resolveSeoFileSettings } from '@/lib/siteAnalytics'
import { getSiteSettings } from '@/lib/siteSettings'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings()
  const { sitemapEnabled } = resolveSeoFileSettings(settings)
  if (!sitemapEnabled) return []

  const siteUrl =
    (typeof settings?.siteUrl === 'string' && settings.siteUrl.trim()) || getPublicServerURL()

  return buildSitemapEntries(siteUrl)
}
