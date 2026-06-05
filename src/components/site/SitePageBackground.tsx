import { publicMediaUrl } from '@/lib/publicAssetPath'

/** Fixed full-page background image (replaces CSS `background-image` on `body`). */
export function SitePageBackground() {
  const src = publicMediaUrl('/legacy/images/page-bg.svg')
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      className="site-page-bg"
      loading="eager"
      decoding="async"
    />
  )
}
