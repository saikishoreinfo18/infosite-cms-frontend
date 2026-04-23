import '../globals.css'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { BootstrapScripts } from '@/components/legacy/BootstrapScripts'
import { buildSiteFooterProps, SiteFooter } from '@/components/site/SiteFooter'
import { buildSiteHeaderProps, SiteHeader } from '@/components/site/SiteHeader'
import { SiteThemeStyle } from '@/components/site/SiteThemeStyle'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { getPayloadClient } from '@/lib/payload'

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayloadClient()
  const siteSettings = await payload.findGlobal({ slug: 'siteSettings', depth: 1 }).catch(() => null)
  const name = (siteSettings?.siteName as string) || 'Info Services'
  const desc = (siteSettings as { defaultSEO?: { description?: string } })?.defaultSEO?.description
  return {
    title: { default: name, template: `%s | ${name}` },
    description: desc || 'Intelligence. Impact.',
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const payload = await getPayloadClient()
  const [siteSettings, navigation, footer] = await Promise.all([
    payload.findGlobal({ slug: 'siteSettings', depth: 2 }).catch(() => null),
    payload.findGlobal({ slug: 'navigation' }).catch(() => null),
    payload.findGlobal({ slug: 'footer' }).catch(() => null),
  ])

  const favicon = siteSettings?.favicon as { url?: string } | number | undefined
  const faviconHref =
    typeof favicon === 'object' && favicon?.url ? resolveMediaURL(favicon) : undefined

  const theme = siteSettings?.theme as Parameters<typeof SiteThemeStyle>[0]['theme']
  const customCss = siteSettings?.customCss as string | undefined

  return (
    <html lang="en">
      <head>
        {faviconHref ? <link rel="icon" href={faviconHref} /> : null}
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css"
          rel="stylesheet"
        />
        <link href="/legacy/css/design-tokens.css" rel="stylesheet" />
        <link href="/legacy/css/styles.css" rel="stylesheet" />
        <link href="/legacy/css/brand-override.css" rel="stylesheet" />
        <link href="/legacy/css/components-layout.css" rel="stylesheet" />
        <link href="/legacy/css/pages-extra.css" rel="stylesheet" />
        <link href="/legacy/css/insights-common.css" rel="stylesheet" />
        <link href="/legacy/css/inner-hero.css" rel="stylesheet" />
        <link href="/legacy/css/inner-pages-polish.css" rel="stylesheet" />
        {/* Legacy page skins (scoped via body classes — see BodyPageClass on routes) */}
        <link href="/legacy/css/page-services-v5.css" rel="stylesheet" />
        <link href="/legacy/css/servicedel.css" rel="stylesheet" />
        <link href="/legacy/css/databricks.css" rel="stylesheet" />
        <link href="/legacy/css/responsive-overrides.css" rel="stylesheet" />
        <SiteThemeStyle theme={theme} customCss={customCss} />
        <style>{`
          body {
            background-color: #05070d !important;
            background-image: url(/legacy/images/page-bg.svg) !important;
            background-attachment: fixed !important;
            background-size: cover !important;
            background-position: center top !important;
            background-repeat: no-repeat !important;
          }

          /* Let global body background show through inner sections */
          body.page-servicedel-v5 .sd-capabilities,
          body.page-servicedel-v5 .sd-cases-section,
          body.page-servicedel-v5 .sd-industries-section,
          body.page-servicedel-v5 .sd-insights-section,
          body.page-servicedel-v5 .sd-testimonials-section,
          body.page-servicedel-v5 .sd-faq-section,
          body.page-servicedel-v5 .sd-partners-section {
            background: transparent !important;
          }

          /* Services archive "Our Approach" wrapper */
          body .services-parallax-section {
            background: transparent !important;
            background-color: transparent !important;
          }

          /* Databricks/technology section wrappers */
          body .dbl-metrics-bar,
          body .dbl-cert-section,
          body .dbl-stories-section,
          body .dbl-services-section,
          body .dbl-testimonials-section,
          body .dbl-faq-section,
          body .dbl-insights-section,
          body #db-enterprise-services,
          body .db-enterprise-services,
          body .section-enterprise-services {
            background: transparent !important;
            background-color: transparent !important;
          }

          /* Insights archives/detail wrappers */
          body .insights-main-section,
          body .insights-page .insights-section,
          body .insights-page .detail-section {
            background: transparent !important;
            background-color: transparent !important;
          }
        `}</style>
      </head>
      <body>
        <SiteHeader {...buildSiteHeaderProps({ siteSettings, navigation })} />
        <main>{children}</main>
        <SiteFooter {...buildSiteFooterProps({ footer, siteSettings })} />
        <BootstrapScripts />
      </body>
    </html>
  )
}
