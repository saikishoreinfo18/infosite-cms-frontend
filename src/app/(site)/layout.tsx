import '../globals.css'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { unstable_noStore as noStore } from 'next/cache'

import { AiSearchStripBridge } from '@/components/chat/AiSearchStripBridge'
import { MarketingFormsBridge } from '@/components/forms/MarketingFormsBridge'
import { ChatLauncher } from '@/components/chat/ChatLauncher'
import { ChatModal } from '@/components/chat/ChatModal'
import { ChatProvider } from '@/components/chat/ChatProvider'
import { BootstrapScripts } from '@/components/legacy/BootstrapScripts'
import { buildSiteFooterProps, SiteFooter } from '@/components/site/SiteFooter'
import { buildSiteHeaderProps, SiteHeader } from '@/components/site/SiteHeader'
import { SitePageLoader } from '@/components/site/SitePageLoader'
import { SitePageMotion } from '@/components/site/SitePageMotion'
import { SiteThemeStyle } from '@/components/site/SiteThemeStyle'
import { resolveAiSearchEnabled } from '@/lib/aiSearch'
import { resolveMediaURL } from '@/lib/mediaUrl'
import { getPayloadClient } from '@/lib/payload'
import { getSiteSettings } from '@/lib/siteSettings'
import { publicAssetPath as siteAsset, publicMediaUrl } from '@/lib/publicAssetPath'
import { MarketingAnalyticsBody, MarketingAnalyticsHead } from '@/components/site/MarketingAnalytics'
import { HomeVideoModalGuard } from '@/components/site/HomeVideoModalGuard'
import { SitePageBackground } from '@/components/site/SitePageBackground'
import { resolveSiteAnalytics } from '@/lib/siteAnalytics'
import { buildSiteBootScript } from '@/lib/bodyPageClass'

/**
 * CMS pages change often (slug edits, layout migrations). Shared ISR was caching
 * notFound() responses and showing blank 404s intermittently across routes.
 */
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings()
  const analytics = resolveSiteAnalytics(siteSettings)
  const name = (siteSettings?.siteName as string) || 'Info Services'
  const desc = (siteSettings as { defaultSEO?: { description?: string } })?.defaultSEO?.description
  const favicon = siteSettings?.favicon
  const faviconFromCms =
    typeof favicon === 'object' && favicon !== null && 'url' in favicon && favicon.url
      ? resolveMediaURL(favicon)
      : undefined
  const defaultFavicon = publicMediaUrl('/legacy/images/logos/favicon.ico')
  return {
    title: { default: name, template: `%s | ${name}` },
    description: desc || 'Intelligence. Impact.',
    icons: faviconFromCms
      ? { icon: [{ url: faviconFromCms }] }
      : {
          icon: [{ url: defaultFavicon, sizes: 'any' }],
        },
    verification: analytics.googleSiteVerification
      ? { google: analytics.googleSiteVerification }
      : undefined,
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  // Always read navigation/footer from DB (not a stale ISR layout snapshot).
  noStore()
  const payload = await getPayloadClient()
  const [siteSettings, navigation, footer] = await Promise.all([
    getSiteSettings(),
    payload.findGlobal({ slug: 'navigation', depth: 2 }).catch(() => null),
    payload.findGlobal({ slug: 'footer' }).catch(() => null),
  ])

  const aiSearchEnabled = resolveAiSearchEnabled(siteSettings)
  const analytics = resolveSiteAnalytics(siteSettings)
  const theme = siteSettings?.theme as Parameters<typeof SiteThemeStyle>[0]['theme']
  const customCss = siteSettings?.customCss as string | undefined

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <MarketingAnalyticsHead
          enableGa4={analytics.enableGa4}
          enableGtm={analytics.enableGtm}
          ga4MeasurementId={analytics.ga4MeasurementId}
          gtmContainerId={analytics.gtmContainerId}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
        <link
          rel="preload"
          href={siteAsset('/legacy/css/design-tokens.css')}
          as="style"
        />
        <link
          rel="preload"
          href={siteAsset('/legacy/css/styles.css')}
          as="style"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css"
          rel="stylesheet"
        />
        <link href={siteAsset('/legacy/css/design-tokens.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/styles.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/brand-override.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/components-layout.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/pages-extra.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/insights-common.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/inner-hero.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/inner-pages-polish.css')} rel="stylesheet" />
        {/* Legacy page skins (scoped via body classes — see BodyPageClass on routes) */}
        <link href={siteAsset('/legacy/css/page-index-v5.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/page-services-v5.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/servicedel.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/service-approach-v2.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/databricks.css')} rel="stylesheet" />
        <link href={siteAsset('/legacy/css/responsive-overrides.css')} rel="stylesheet" />
        {aiSearchEnabled ? <link href={siteAsset('/legacy/css/chat.css')} rel="stylesheet" /> : null}
        <SiteThemeStyle theme={theme} customCss={customCss} />
        <style>{`
          /* Brief hide until inline boot sets data-site-booted (same tick). Loader overlay
             handles longer paint masking — do not pair with site-page-loading opacity. */
          body:not([data-site-booted]) main {
            opacity: 0;
          }

          body[data-site-booted] main {
            opacity: 1;
            transition: opacity 0.15s ease-out;
          }

          @media (prefers-reduced-motion: reduce) {
            body:not([data-site-booted]) main {
              opacity: 1;
            }

            body[data-site-booted] main {
              transition: none;
            }
          }

          body {
            background-color: #05070d !important;
          }

          .site-page-bg {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center top;
            z-index: 0;
            pointer-events: none;
          }

          body:not(.page-index-v5) {
            animation: page-bg-drift 14s ease-in-out infinite alternate;
          }

          body:not(.page-index-v5)::before {
            content: '';
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 0;
            background:
              radial-gradient(circle at 18% 24%, rgba(59, 150, 255, 0.28), transparent 44%),
              radial-gradient(circle at 82% 18%, rgba(139, 92, 246, 0.24), transparent 42%),
              radial-gradient(circle at 50% 78%, rgba(56, 189, 248, 0.18), transparent 48%);
            animation: page-aurora-shift 12s ease-in-out infinite alternate;
          }

          body:not(.page-index-v5)::after {
            content: '';
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 0;
            opacity: 0.2;
            background-image:
              linear-gradient(rgba(78, 143, 255, 0.18) 1px, transparent 1px),
              linear-gradient(90deg, rgba(78, 143, 255, 0.12) 1px, transparent 1px);
            background-size: 96px 96px, 96px 96px;
            mask-image: radial-gradient(circle at 50% 40%, black 18%, transparent 72%);
            animation: page-grid-float 16s linear infinite;
          }

          body > * {
            position: relative;
            z-index: 1;
          }

          @keyframes page-bg-drift {
            0% { background-position: center top; }
            100% { background-position: center 80px; }
          }

          @keyframes page-aurora-shift {
            0% {
              transform: translate3d(0, 0, 0) scale(1);
              opacity: 0.65;
            }
            100% {
              transform: translate3d(0, -26px, 0) scale(1.12);
              opacity: 1;
            }
          }

          @keyframes page-grid-float {
            0% { background-position: 0 0, 0 0; }
            100% { background-position: 0 96px, 96px 0; }
          }

          @media (prefers-reduced-motion: reduce) {
            body:not(.page-index-v5) {
              animation: none !important;
            }
            body:not(.page-index-v5)::before {
              animation: none !important;
            }
            body:not(.page-index-v5)::after {
              animation: none !important;
            }
          }

          /* Keep original section tones, only reduce opacity */
          body.page-servicedel-v5 .sd-capabilities,
          body.page-servicedel-v5 .sd-industries-section,
          body.page-servicedel-v5 .sd-testimonials-section,
          body.page-servicedel-v5 .sd-partners-section {
            background-color: rgba(6, 10, 24, 0.55) !important;
          }

          body.page-servicedel-v5 .sd-cases-section,
          body.page-servicedel-v5 .sd-insights-section,
          body.page-servicedel-v5 .sd-faq-section {
            background-color: rgba(2, 4, 10, 0.55) !important;
          }

          /* Services archive "Our Approach" wrapper */
          body .services-parallax-section {
            background: rgba(6, 10, 24, 0.55) !important;
            background-color: rgba(6, 10, 24, 0.55) !important;
          }

          /* Databricks/technology section wrappers (match original tokens) */
          body .dbl-metrics-bar,
          body .dbl-stories-section,
          body .dbl-testimonials-section,
          body .dbl-insights-section {
            background: rgba(2, 4, 10, 0.55) !important;
            background-color: rgba(2, 4, 10, 0.55) !important;
          }

          body .dbl-cert-section,
          body .dbl-services-section,
          body .dbl-faq-section,
          body #db-enterprise-services,
          body .db-enterprise-services,
          body .section-enterprise-services {
            background: rgba(6, 10, 24, 0.55) !important;
            background-color: rgba(6, 10, 24, 0.55) !important;
          }

          /* Insights archives/detail wrappers (match original colors) */
          body .insights-main-section {
            background: rgba(2, 4, 10, 0.55) !important;
            background-color: rgba(2, 4, 10, 0.55) !important;
          }

          body .insights-page .insights-section {
            background: rgba(11, 11, 11, 0.55) !important;
            background-color: rgba(11, 11, 11, 0.55) !important;
          }

          body .insights-page .detail-section {
            background: rgba(5, 8, 16, 0.55) !important;
            background-color: rgba(5, 8, 16, 0.55) !important;
          }

          /* Inline section backgrounds from migrated HTML (e.g. /about-us) */
          body section[style*="background-color:#02040a"],
          body section[style*="background-color: #02040a"],
          body section[style*="background:#02040a"],
          body section[style*="background: #02040a"],
          body .cms-page-content [style*="background-color:#02040a"],
          body .cms-page-content [style*="background-color: #02040a"],
          body .cms-page-content [style*="background:#02040a"],
          body .cms-page-content [style*="background: #02040a"],
          body div[class*="section"][style*="background-color:#02040a"],
          body div[class*="section"][style*="background-color: #02040a"],
          body div[class*="section"][style*="background:#02040a"],
          body div[class*="section"][style*="background: #02040a"] {
            background-color: rgba(2, 4, 10, 0.55) !important;
          }

          body section[style*="background-color:#060a18"],
          body section[style*="background-color: #060a18"],
          body section[style*="background:#060a18"],
          body section[style*="background: #060a18"],
          body .cms-page-content [style*="background-color:#060a18"],
          body .cms-page-content [style*="background-color: #060a18"],
          body .cms-page-content [style*="background:#060a18"],
          body .cms-page-content [style*="background: #060a18"],
          body div[class*="section"][style*="background-color:#060a18"],
          body div[class*="section"][style*="background-color: #060a18"],
          body div[class*="section"][style*="background:#060a18"],
          body div[class*="section"][style*="background: #060a18"] {
            background-color: rgba(6, 10, 24, 0.55) !important;
          }

          body section[style*="background-color:#0b0b0b"],
          body section[style*="background-color: #0b0b0b"],
          body section[style*="background-color:#0B0B0B"],
          body section[style*="background-color: #0B0B0B"],
          body section[style*="background:#0b0b0b"],
          body section[style*="background: #0b0b0b"],
          body section[style*="background:#0B0B0B"],
          body section[style*="background: #0B0B0B"],
          body .cms-page-content [style*="background-color:#0b0b0b"],
          body .cms-page-content [style*="background-color: #0b0b0b"],
          body .cms-page-content [style*="background-color:#0B0B0B"],
          body .cms-page-content [style*="background-color: #0B0B0B"],
          body .cms-page-content [style*="background:#0b0b0b"],
          body .cms-page-content [style*="background: #0b0b0b"],
          body .cms-page-content [style*="background:#0B0B0B"],
          body .cms-page-content [style*="background: #0B0B0B"],
          body div[class*="section"][style*="background-color:#0b0b0b"],
          body div[class*="section"][style*="background-color: #0b0b0b"],
          body div[class*="section"][style*="background-color:#0B0B0B"],
          body div[class*="section"][style*="background-color: #0B0B0B"],
          body div[class*="section"][style*="background:#0b0b0b"],
          body div[class*="section"][style*="background: #0b0b0b"],
          body div[class*="section"][style*="background:#0B0B0B"],
          body div[class*="section"][style*="background: #0B0B0B"] {
            background-color: rgba(11, 11, 11, 0.55) !important;
          }

          body section[style*="background-color:#050810"],
          body section[style*="background-color: #050810"],
          body section[style*="background:#050810"],
          body section[style*="background: #050810"],
          body .cms-page-content [style*="background-color:#050810"],
          body .cms-page-content [style*="background-color: #050810"],
          body .cms-page-content [style*="background:#050810"],
          body .cms-page-content [style*="background: #050810"],
          body div[class*="section"][style*="background-color:#050810"],
          body div[class*="section"][style*="background-color: #050810"],
          body div[class*="section"][style*="background:#050810"],
          body div[class*="section"][style*="background: #050810"] {
            background-color: rgba(5, 8, 16, 0.55) !important;
          }

          body section[style*="background-color:#0b1220"],
          body section[style*="background-color: #0b1220"],
          body section[style*="background:#0b1220"],
          body section[style*="background: #0b1220"],
          body .cms-page-content [style*="background-color:#0b1220"],
          body .cms-page-content [style*="background-color: #0b1220"],
          body .cms-page-content [style*="background:#0b1220"],
          body .cms-page-content [style*="background: #0b1220"],
          body div[class*="section"][style*="background-color:#0b1220"],
          body div[class*="section"][style*="background-color: #0b1220"],
          body div[class*="section"][style*="background:#0b1220"],
          body div[class*="section"][style*="background: #0b1220"] {
            background-color: rgba(11, 18, 32, 0.55) !important;
          }

          /* Migrated inline sections: alternate clean separation backgrounds */
          body .cms-page-content section.inline-bg-section.inline-bg-odd {
            background-color: rgba(2, 4, 10, 0.55) !important;
          }

          body .cms-page-content section.inline-bg-section.inline-bg-even {
            background-color: rgba(6, 10, 24, 0.55) !important;
          }
        `}</style>
      </head>
      <body className="legacy-php theme-v2-page" suppressHydrationWarning>
        <noscript>
          <style>{`body:not([data-site-booted]) main, body.site-page-loading main { opacity: 1 !important; pointer-events: auto !important; } .site-page-loader { display: none !important; }`}</style>
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: buildSiteBootScript() }} />
        <MarketingAnalyticsBody enableGtm={analytics.enableGtm} gtmContainerId={analytics.gtmContainerId} />
        <HomeVideoModalGuard />
        <SitePageBackground />
        <SitePageLoader />
        <ChatProvider>
          <SiteHeader {...buildSiteHeaderProps({ siteSettings, navigation })} />
          <main>{children}</main>
          <SiteFooter {...buildSiteFooterProps({ footer, siteSettings })} />
          <BootstrapScripts />
          <MarketingFormsBridge />
          <SitePageMotion />
          {aiSearchEnabled ? (
            <>
              <AiSearchStripBridge />
              <ChatModal />
              <ChatLauncher />
            </>
          ) : null}
        </ChatProvider>
      </body>
    </html>
  )
}
