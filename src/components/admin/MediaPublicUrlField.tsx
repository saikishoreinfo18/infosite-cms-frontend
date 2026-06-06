'use client'

import { useField, useFormFields } from '@payloadcms/ui'
import React from 'react'

import { resolveAssetUrl } from '@/lib/mediaUrl'

type Props = {
  field?: {
    label?: string
    admin?: {
      description?: string
    }
  }
}

/** Sidebar field: shows the resolved public S3/CloudFront URL for a media upload. */
export function MediaPublicUrlField({ field }: Props) {
  const { value: legacyValue } = useField<string>({ path: 'legacyImageUrl' })
  const uploadUrl = useFormFields(([fields]) => fields.url?.value as string | undefined)

  const publicUrl =
    resolveAssetUrl(uploadUrl) ||
    resolveAssetUrl(legacyValue) ||
    ''

  const importSource =
    legacyValue &&
    legacyValue !== publicUrl &&
    !legacyValue.startsWith('https://infoservices-website-cms-prod-media')
      ? legacyValue
      : ''

  return (
    <div className="field-type text">
      <label className="field-label" htmlFor="media-public-url-display">
        {field?.label || 'Public Media URL'}
      </label>
      {field?.admin?.description ? (
        <p className="field-description" style={{ marginBottom: 8 }}>
          {field.admin.description}
        </p>
      ) : null}
      <input
        id="media-public-url-display"
        type="text"
        readOnly
        value={publicUrl || '—'}
        style={{
          width: '100%',
          padding: '8px 10px',
          borderRadius: 4,
          border: '1px solid var(--theme-elevation-150)',
          background: 'var(--theme-elevation-50)',
          color: 'var(--theme-text)',
          fontSize: 13,
        }}
      />
      {publicUrl ? (
        <a
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-block', marginTop: 8, fontSize: 12, color: '#4ea1ff' }}
        >
          Open in new tab
        </a>
      ) : null}
      {importSource ? (
        <p style={{ marginTop: 8, marginBottom: 0, fontSize: 11, color: '#7d8596' }}>
          Import source: {importSource}
        </p>
      ) : null}
    </div>
  )
}
