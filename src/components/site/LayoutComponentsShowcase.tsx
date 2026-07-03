'use client'

import Link from 'next/link'

import { RenderBlocks } from '@/components/RenderBlocks'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { CONTENT_TYPE_SCOPE, LAYOUT_BLOCK_CATALOG } from '@/lib/layoutBlockCatalog'
import { LAYOUT_BLOCK_SCOPE_NOTE } from '@/lib/layoutRegistry'

function statusBadge(status: string) {
  const map: Record<string, string> = {
    stable: 'bg-success',
    beta: 'bg-warning text-dark',
    legacy: 'bg-secondary',
    planned: 'bg-info text-dark',
  }
  return map[status] || 'bg-secondary'
}

export function LayoutComponentsShowcase() {
  return (
    <div className="layout-components-page text-white" style={{ background: 'var(--bg-dark, #05070d)' }}>
      <header className="border-bottom border-secondary border-opacity-25 py-5">
        <div className="container">
          <p className="sd-eyebrow mb-2">CMS Layout Catalog</p>
          <h1 className="sd-section-title mb-3">Page layout components</h1>
          <p className="text-white-50 col-lg-9 mb-4">{LAYOUT_BLOCK_SCOPE_NOTE}</p>
          <p className="text-white-50 col-lg-9 mb-0">
            Use this page to preview how each block renders before adding it in the admin. Open{' '}
            <strong>Pages → Sections (blocks)</strong> or <strong>Globals → Home Page → Sections</strong>, click{' '}
            <strong>Add block</strong>, and pick the matching block type.
          </p>
        </div>
      </header>

      <section className="py-5 border-bottom border-secondary border-opacity-25">
        <div className="container">
          <h2 className="h4 text-white mb-4">What is managed where</h2>
          <div className="row g-4">
            {Object.values(CONTENT_TYPE_SCOPE).map((scope) => (
              <div key={scope.label} className="col-lg-6">
                <article className="v5-glass-card p-4 h-100">
                  <h3 className="h6 text-white fw-bold mb-2">{scope.label}</h3>
                  <p className="small text-white-50 mb-2">
                    <strong>Admin:</strong> {scope.adminPath}
                  </p>
                  <ul className="small text-white-50 mb-2">
                    {scope.appliesTo.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  {'note' in scope && scope.note ? <p className="small text-white-50 mb-0">{scope.note}</p> : null}
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="layout-components-list">
        {LAYOUT_BLOCK_CATALOG.map((entry) => (
          <section
            key={entry.slug}
            id={`block-${entry.slug}`}
            className="py-5 border-bottom border-secondary border-opacity-25"
          >
            <div className="container mb-4">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                <h2 className="h4 text-white mb-0">{entry.label}</h2>
                <code className="small text-info">{entry.slug}</code>
                <span className={`badge rounded-pill ${statusBadge(entry.status)}`}>{entry.status}</span>
                <span className="badge rounded-pill bg-dark border border-secondary">{entry.scope}</span>
              </div>
              <p className="text-white-50 mb-3">{entry.description}</p>
              <p className="small text-white-50 mb-3">
                <strong>Add in admin:</strong> {entry.adminWhere}
              </p>
              {entry.maxPerPage ? (
                <p className="small text-warning mb-3">Recommended max {entry.maxPerPage} per page (avoid duplicates).</p>
              ) : null}
              {entry.legacyFingerprints?.length ? (
                <p className="small text-white-50 mb-3">
                  <strong>Replaces legacy HTML:</strong> {entry.legacyFingerprints.join(', ')}
                </p>
              ) : null}
              <dl className="row small text-white-50 mb-0">
                {entry.fields.map((field) => (
                  <div key={field.name} className="col-md-6 mb-2">
                    <dt className="text-white d-inline">{field.name}</dt>
                    <span className="text-white-50"> ({field.type}) — {field.description}</span>
                  </div>
                ))}
              </dl>
            </div>
            <div className="layout-component-preview border-top border-secondary border-opacity-25 pt-2">
              {entry.scope === 'home' ? <BodyPageClass className="page-index-v5" /> : null}
              {entry.scope === 'pages' ? <BodyPageClass className="page-servicedel-v5" /> : null}
              {entry.scope === 'home' ? (
                <RenderBlocks blocks={[entry.sampleBlock]} aiSearchEnabled layoutContext="home" />
              ) : (
                <RenderBlocks blocks={[entry.sampleBlock]} aiSearchEnabled />
              )}
            </div>
          </section>
        ))}
      </div>

      <footer className="py-5">
        <div className="container text-center">
          <p className="text-white-50 small mb-3">
            Legacy <code>htmlEmbed</code> blocks are deprecated. Run <code>pnpm cms:audit-html-embeds</code> to inventory
            remaining HTML sections.
          </p>
          <Link href="/admin" className="v5-btn-outline text-decoration-none">
            Open CMS Admin
          </Link>
        </div>
      </footer>
    </div>
  )
}
