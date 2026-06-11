import Script from 'next/script'

type MarketingAnalyticsHeadProps = {
  ga4MeasurementId?: string
  gtmContainerId?: string
  enableGa4?: boolean
  enableGtm?: boolean
}

export function MarketingAnalyticsHead({
  ga4MeasurementId,
  gtmContainerId,
  enableGa4,
  enableGtm,
}: MarketingAnalyticsHeadProps) {
  const gtmId = enableGtm && gtmContainerId?.trim() ? gtmContainerId.trim() : ''
  const ga4Id = enableGa4 && ga4MeasurementId?.trim() ? ga4MeasurementId.trim() : ''

  return (
    <>
      {gtmId ? (
        <Script id="gtm-head" strategy="beforeInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`}</Script>
      ) : null}
      {ga4Id ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-config" strategy="afterInteractive">{`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga4Id}');
`}</Script>
        </>
      ) : null}
    </>
  )
}

export function MarketingAnalyticsBody({
  gtmContainerId,
  enableGtm,
}: Pick<MarketingAnalyticsHeadProps, 'gtmContainerId' | 'enableGtm'>) {
  const gtmId = enableGtm && gtmContainerId?.trim() ? gtmContainerId.trim() : ''
  if (!gtmId) return null

  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
        height="0"
        width="0"
        style={{ display: 'none', visibility: 'hidden' }}
        title="Google Tag Manager"
      />
    </noscript>
  )
}
