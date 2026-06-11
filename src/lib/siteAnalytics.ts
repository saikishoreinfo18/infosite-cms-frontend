/** Default production values from marketing (editable in Site Settings → Analytics). */
export const DEFAULT_GA4_MEASUREMENT_ID = 'G-RYJS64RR2K'
export const DEFAULT_GTM_CONTAINER_ID = 'GTM-TSFX3QDF'
export const DEFAULT_GOOGLE_SITE_VERIFICATION = 'TyqWiNs4DBxh4Ydy3E_VTGqm5UakGJXc0Z0UyK79GA8'

export type SiteAnalyticsSettings = {
  enableGa4?: boolean | null
  ga4MeasurementId?: string | null
  enableGtm?: boolean | null
  gtmContainerId?: string | null
  googleSiteVerification?: string | null
}

export type SiteSeoFileSettings = {
  sitemapEnabled?: boolean | null
  robotsTxt?: string | null
  llmsTxt?: string | null
}

export function resolveSiteAnalytics(settings: { analytics?: SiteAnalyticsSettings | null } | null | undefined) {
  const analytics = settings?.analytics

  const ga4MeasurementId = (analytics?.ga4MeasurementId?.trim() || DEFAULT_GA4_MEASUREMENT_ID).trim()
  const gtmContainerId = (analytics?.gtmContainerId?.trim() || DEFAULT_GTM_CONTAINER_ID).trim()
  const googleSiteVerification = (
    analytics?.googleSiteVerification?.trim() || DEFAULT_GOOGLE_SITE_VERIFICATION
  ).trim()

  return {
    enableGa4: analytics?.enableGa4 !== false && Boolean(ga4MeasurementId),
    enableGtm: analytics?.enableGtm !== false && Boolean(gtmContainerId),
    ga4MeasurementId,
    gtmContainerId,
    googleSiteVerification,
  }
}

export function resolveSeoFileSettings(settings: { seoFiles?: SiteSeoFileSettings | null } | null | undefined) {
  const seoFiles = settings?.seoFiles
  return {
    sitemapEnabled: seoFiles?.sitemapEnabled !== false,
    robotsTxt: seoFiles?.robotsTxt?.trim() || '',
    llmsTxt: seoFiles?.llmsTxt?.trim() || '',
  }
}

export function defaultRobotsTxt(siteUrl: string): string {
  const base = siteUrl.replace(/\/$/, '')
  return `User-agent: *
Allow: /

Disallow: /admin/
Disallow: /api/

Sitemap: ${base}/sitemap.xml
`
}

export function defaultLlmsTxt(siteUrl: string, siteName = 'Info Services'): string {
  const base = siteUrl.replace(/\/$/, '')
  return `# ${siteName}

> Enterprise cloud, data, AI/ML, and digital transformation services.

## Website
- ${base}/

## Key pages
- ${base}/about-us
- ${base}/capabilities
- ${base}/blogs
- ${base}/case-studies
- ${base}/contact
`
}
