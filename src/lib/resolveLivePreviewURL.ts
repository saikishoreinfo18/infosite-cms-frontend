import type { SanitizedCollectionConfig, SanitizedGlobalConfig } from 'payload'

function origin() {
  const base =
    process.env.PAYLOAD_PUBLIC_SERVER_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'http://localhost:3000'
  return base.replace(/\/$/, '')
}

/**
 * Iframe URL for Payload Live Preview (see `admin.livePreview` in payload.config).
 */
export function resolveLivePreviewURL(args: {
  collectionConfig?: SanitizedCollectionConfig
  data: Record<string, any>
  globalConfig?: SanitizedGlobalConfig
}): string {
  const root = origin()

  const g = args.globalConfig?.slug
  if (g === 'homePage' || g === 'siteSettings' || g === 'navigation' || g === 'footer') {
    return `${root}/`
  }

  const collectionSlug = args.collectionConfig?.slug
  const docSlug = args.data?.slug as string | undefined

  switch (collectionSlug) {
    case 'pages':
      return docSlug ? `${root}/${encodeURIComponent(docSlug)}` : root
    case 'blogPosts':
      return docSlug ? `${root}/blogs/${encodeURIComponent(docSlug)}` : `${root}/blogs`
    case 'caseStudies':
      return docSlug ? `${root}/case-studies/${encodeURIComponent(docSlug)}` : `${root}/case-studies`
    case 'whitepapers':
      return docSlug ? `${root}/whitepapers/${encodeURIComponent(docSlug)}` : `${root}/whitepapers`
    case 'services':
      return docSlug ? `${root}/services/${encodeURIComponent(docSlug)}` : `${root}/services`
    default:
      return root
  }
}
