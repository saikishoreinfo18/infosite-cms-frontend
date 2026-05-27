/**
 * BACKUP — legacy Services stack (archived May 2026)
 * ================================================
 *
 * This file is NOT routed. It documents what was removed when we consolidated on
 * capability pages only.
 *
 * REMOVED FROM THE APP
 * --------------------
 * - Payload CMS collection: `services` (`src/collections/Services.ts` deleted)
 * - Admin: `/admin/collections/services` (no longer exists)
 * - Public routes: `/services` and `/services/[slug]` → 404 (`page.tsx` / `[slug]/page.tsx`)
 * - Component: `LiveServiceDetail.tsx` (deleted)
 *
 * REPLACEMENTS (use these instead)
 * --------------------------------
 * - Listing: `/capabilities` → `src/app/(site)/capabilities/page.tsx`
 * - Detail:  `/capability/{slug}` → `pages` collection, slug `capability/{slug}`
 * - Card blurbs on `/capabilities`: page SEO/hero, then `CAPABILITY_CARD_EXCERPTS` in
 *   `src/lib/capabilityCatalog.ts` (built from `servicesSeed` in `src/seed/legacy-content.ts`)
 * - HTML builders for Our Approach v2: `src/seed/serviceReferenceContent.ts` (reference slugs
 *   like `ai-machine-learning`, not a CMS collection)
 *
 * BACKUP PAGES (layout previews only)
 * -----------------------------------
 * - `capability/ai-and-ml-services-v3` — legacy v1 timeline layout (noindex)
 * - `capability/ai-and-ml-services-v2` — v2 layout preview (noindex)
 *
 * DATABASE
 * --------
 * SQLite may still contain `services` / `services_*` tables from older deploys. They are
 * unused after this change. Optional cleanup (local DB only):
 *   sqlite3 payload.db "SELECT name FROM sqlite_master WHERE name LIKE 'services%';"
 *   — then DROP TABLE for each name if you want a smaller DB file.
 *
 * The component below is a minimal snapshot of the old `/services` archive page pattern
 * (hero + parallax cards fed from the removed `services` collection). Do not import in routes.
 */
import Script from 'next/script'

import { InnerPageHero } from '@/components/site/InnerPageHero'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { servicesSeed } from '@/seed/legacy-content'

const BASE_PATH = (process.env.NEXT_BASE_PATH || '').trim()

function siteAsset(path: string): string {
  if (!path.startsWith('/')) return path
  if (!BASE_PATH || BASE_PATH === '/') return path
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path
  return `${BASE_PATH}${path}`
}

/** Reference-only: former `services` collection rows (from seed, not CMS). */
export const REMOVED_SERVICES_COLLECTION_SEED = servicesSeed

/**
 * @deprecated Not used in production. Reference implementation for the old archive UI.
 */
export default function LegacyServicesArchiveBackupReference() {
  const serviceItems = servicesSeed.slice(0, 6)

  return (
    <>
      <BodyPageClass className="page-servicedel-v5 theme-v2-page" />
      <div className="cms-page-content">
        <InnerPageHero
          overlay="v5"
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services (removed)' }]}
          tag="ARCHIVED"
          title="Enterprise-Grade"
          highlight="Services"
          subtitle="This route was replaced by /capabilities and /capability/* pages."
          ctas={[
            { label: 'View Capabilities', href: '/capabilities', variant: 'v5-primary' },
            { label: 'Contact', href: '/contact', variant: 'v5-outline' },
          ]}
        />

        <section className="py-5" style={{ background: 'var(--bg-dark, #05070d)' }}>
          <div className="container">
            <p className="text-white-50 mb-4">
              The Payload <code>services</code> collection and <code>/services/*</code> URLs were removed.
              Edit capability content under <strong>Pages</strong> (slugs <code>capability/…</code>).
            </p>
            <div className="parallax-stack">
              {serviceItems.map((item, idx) => (
                <article className="parallax-card parallax-card-upgraded mb-4 p-4" key={item.slug}>
                  <span className="home-v2-kicker theme-v2-kicker d-block mb-2">{item.tag}</span>
                  <h3 className="parallax-title text-white">{item.title}</h3>
                  {item.excerpt ? <p className="parallax-desc text-white-50">{item.excerpt}</p> : null}
                  <p className="small text-white-50 mb-0">
                    Was: /services/{item.slug} → Now: map to a <code>capability/…</code> page in admin.
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Script src={siteAsset('/legacy/js/service-tabs.js')} strategy="afterInteractive" />
    </>
  )
}
