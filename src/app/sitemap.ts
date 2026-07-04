import type { MetadataRoute } from 'next'

import { buildSitemapEntries } from '@/lib/buildSitemapEntries'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { resolveSeoFileSettings } from '@/lib/siteAnalytics'
import { getSiteSettings } from '@/lib/siteSettings'

// Generated at request time so Docker/CodeBuild does not require a fully migrated
// schema (buildspec.yml intentionally skips DB migrations during image build).
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings()
  const { sitemapEnabled } = resolveSeoFileSettings(settings)
  if (!sitemapEnabled) return []

  const siteUrl =
    (typeof settings?.siteUrl === 'string' && settings.siteUrl.trim()) || getPublicServerURL()

  return buildSitemapEntries(siteUrl)
}
