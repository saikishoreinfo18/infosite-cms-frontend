'use client'

import { useAuth } from '@payloadcms/ui'
import { useState, type CSSProperties } from 'react'

type Scope = 'all' | 'layout' | 'media'

function isStaffRole(role: unknown): boolean {
  return role === 'admin' || role === 'editor'
}

const buttonStyle: CSSProperties = {
  padding: '0.45rem 0.85rem',
  borderRadius: '4px',
  border: '1px solid var(--theme-elevation-250)',
  background: 'var(--theme-elevation-50)',
  color: 'var(--theme-text)',
  cursor: 'pointer',
  fontSize: '0.875rem',
}

export function ClearSiteCachePanel() {
  const { user } = useAuth()
  const [loading, setLoading] = useState<Scope | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (!isStaffRole(user?.role)) return null

  async function clearCache(scope: Scope) {
    setLoading(scope)
    setMessage(null)
    setError(null)

    try {
      const res = await fetch('/api/admin/clear-cache', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope }),
      })
      const data = (await res.json()) as { ok?: boolean; message?: string }
      if (!res.ok || !data.ok) {
        throw new Error(data.message || 'Could not clear cache')
      }
      setMessage(data.message || 'Cache cleared.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear cache')
    } finally {
      setLoading(null)
    }
  }

  return (
    <section
      style={{
        marginBottom: '1.5rem',
        padding: '1rem 1.25rem',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '6px',
        background: 'var(--theme-elevation-0)',
      }}
    >
      <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem', fontWeight: 600 }}>Site cache</h2>
      <p style={{ margin: '0 0 1rem', color: 'var(--theme-elevation-600)', fontSize: '0.875rem', lineHeight: 1.5 }}>
        Publishing in the CMS already refreshes affected pages. Use these buttons if the live site still looks
        stale (CloudFront edge cache).
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button
          type="button"
          style={buttonStyle}
          disabled={loading !== null}
          onClick={() => clearCache('all')}
        >
          {loading === 'all' ? 'Clearing…' : 'Clear full site cache'}
        </button>
        <button
          type="button"
          style={buttonStyle}
          disabled={loading !== null}
          onClick={() => clearCache('layout')}
        >
          {loading === 'layout' ? 'Clearing…' : 'Clear header / footer'}
        </button>
        <button
          type="button"
          style={buttonStyle}
          disabled={loading !== null}
          onClick={() => clearCache('media')}
        >
          {loading === 'media' ? 'Clearing…' : 'Clear media CDN'}
        </button>
      </div>
      {message ? (
        <p style={{ margin: '0.75rem 0 0', color: 'var(--theme-success-500)', fontSize: '0.875rem' }}>{message}</p>
      ) : null}
      {error ? (
        <p style={{ margin: '0.75rem 0 0', color: 'var(--theme-error-500)', fontSize: '0.875rem' }}>{error}</p>
      ) : null}
    </section>
  )
}
