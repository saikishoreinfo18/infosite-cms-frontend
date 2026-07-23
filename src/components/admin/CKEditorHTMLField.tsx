'use client'

import { useField } from '@payloadcms/ui'
import 'ckeditor5/ckeditor5.css'

import type { TextareaFieldClientProps } from 'payload'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

type Props = TextareaFieldClientProps & {
  field: TextareaFieldClientProps['field'] & {
    admin?: TextareaFieldClientProps['field']['admin'] & {
      custom?: {
        editorHeight?: number
        defaultMode?: 'raw' | 'visual'
      }
    }
  }
}

type CKEditorBundle = {
  CKEditor: any
  ClassicEditor: any
  editorConfig: any
}

async function loadCKEditorBundle(): Promise<CKEditorBundle> {
  const [{ CKEditor }, ckeditor] = await Promise.all([
    import('@ckeditor/ckeditor5-react'),
    import('ckeditor5'),
  ])

  const editorConfig = {
    licenseKey: 'GPL',
    plugins: [
      ckeditor.Alignment,
      ckeditor.Autoformat,
      ckeditor.BlockQuote,
      ckeditor.Bold,
      ckeditor.Code,
      ckeditor.CodeBlock,
      ckeditor.Essentials,
      ckeditor.FindAndReplace,
      ckeditor.FontBackgroundColor,
      ckeditor.FontColor,
      ckeditor.FontFamily,
      ckeditor.FontSize,
      ckeditor.GeneralHtmlSupport,
      ckeditor.Heading,
      ckeditor.Highlight,
      ckeditor.HorizontalLine,
      ckeditor.HtmlEmbed,
      ckeditor.Indent,
      ckeditor.IndentBlock,
      ckeditor.Italic,
      ckeditor.Link,
      ckeditor.List,
      ckeditor.Paragraph,
      ckeditor.PasteFromOffice,
      ckeditor.RemoveFormat,
      ckeditor.SelectAll,
      ckeditor.SourceEditing,
      ckeditor.SpecialCharacters,
      ckeditor.Strikethrough,
      ckeditor.Subscript,
      ckeditor.Superscript,
      ckeditor.Table,
      ckeditor.TableCellProperties,
      ckeditor.TableProperties,
      ckeditor.TableToolbar,
      ckeditor.Underline,
      ckeditor.Undo,
    ],
    toolbar: {
      items: [
        'sourceEditing',
        '|',
        'undo',
        'redo',
        '|',
        'findAndReplace',
        '|',
        'heading',
        '|',
        'fontFamily',
        'fontSize',
        'fontColor',
        'fontBackgroundColor',
        '|',
        'bold',
        'italic',
        'underline',
        'strikethrough',
        'subscript',
        'superscript',
        'code',
        'removeFormat',
        '|',
        'alignment',
        'bulletedList',
        'numberedList',
        'outdent',
        'indent',
        '|',
        'link',
        'blockQuote',
        'insertTable',
        'horizontalLine',
        'htmlEmbed',
        'codeBlock',
        'specialCharacters',
        'selectAll',
      ],
      shouldNotGroupWhenFull: false,
    },
    htmlSupport: {
      allow: [
        {
          name: /.*/,
          attributes: true,
          classes: true,
          styles: true,
        },
      ],
    },
    // Previews sanitize/wrap embeds and often alter saved markup.
    htmlEmbed: {
      showPreviews: false,
    },
    link: {
      addTargetToExternalLinks: false,
      decorators: {
        openInNewTab: {
          mode: 'manual' as const,
          label: 'Open in a new tab',
          attributes: {
            target: '_blank',
            rel: 'noopener noreferrer',
          },
        },
      },
    },
    table: {
      contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells', 'tableProperties', 'tableCellProperties'],
    },
  }

  return {
    CKEditor,
    ClassicEditor: ckeditor.ClassicEditor,
    editorConfig,
  }
}

function localizedText(value: unknown): ReactNode {
  if (!value) return null
  if (typeof value === 'string') return value
  if (typeof value === 'object') return Object.values(value as Record<string, string>)[0] || null
  return String(value)
}

export function CKEditorHTMLField({ field, path, readOnly }: Props) {
  const [bundle, setBundle] = useState<CKEditorBundle | null>(null)
  const { errorMessage, setValue, showError, value } = useField<string | Record<string, unknown>>({
    path,
  })
  const description = localizedText(field?.admin?.description)
  const label = localizedText(field?.label) || field?.name
  const editorHeight = field?.admin?.custom?.editorHeight ?? 420
  const preferredMode = field?.admin?.custom?.defaultMode === 'visual' ? 'visual' : 'raw'
  const [mode, setMode] = useState<'raw' | 'visual'>(preferredMode)
  const stringValue = typeof value === 'string' ? value : ''
  // Freeze initial HTML for the visual editor instance so React does not re-feed
  // rewritten getData() back through the `data` prop in a loop.
  const visualSeedRef = useRef(stringValue)
  const [visualSeed, setVisualSeed] = useState(stringValue)
  const suppressWriteRef = useRef(true)

  useEffect(() => {
    let mounted = true
    if (mode !== 'visual') return

    loadCKEditorBundle()
      .then((nextBundle) => {
        if (mounted) setBundle(nextBundle)
      })
      .catch((error: unknown) => {
        console.error('[CKEditorHTMLField] failed to load CKEditor', error)
      })

    return () => {
      mounted = false
    }
  }, [mode])

  const switchToVisual = () => {
    visualSeedRef.current = stringValue
    setVisualSeed(stringValue)
    suppressWriteRef.current = true
    setBundle(null)
    setMode('visual')
  }

  const switchToRaw = () => {
    setMode('raw')
  }

  const fieldId = useMemo(() => `field-${path}`, [path])

  return (
    <div className={`field-type textarea ckeditor-html-field${showError ? ' error' : ''}`}>
      <div className="ckeditor-html-field__header">
        <label className="field-label" htmlFor={fieldId}>
          {label}
          {field?.required ? <span className="required">*</span> : null}
        </label>
        <div className="ckeditor-html-field__mode-toggle" role="group" aria-label="HTML editor mode">
          <button
            type="button"
            className={mode === 'raw' ? 'is-active' : ''}
            disabled={Boolean(readOnly)}
            onClick={switchToRaw}
          >
            Raw HTML
          </button>
          <button
            type="button"
            className={mode === 'visual' ? 'is-active' : ''}
            disabled={Boolean(readOnly)}
            onClick={switchToVisual}
          >
            Visual
          </button>
        </div>
      </div>
      {description ? <p className="field-description">{description}</p> : null}
      <p className="field-description ckeditor-html-field__hint">
        {mode === 'raw'
          ? 'Raw HTML mode preserves classes and markup exactly on save. Prefer this for legacy sections.'
          : 'Visual mode can reformat HTML when you edit. Save only after intentional changes; use Source in the toolbar for safer tweaks.'}
      </p>
      {value && typeof value !== 'string' ? (
        <p className="field-description" style={{ color: 'var(--theme-error-500)' }}>
          This field still contains legacy Lexical JSON. Run the mainContent HTML migration before editing.
        </p>
      ) : null}

      {mode === 'raw' ? (
        <textarea
          id={fieldId}
          className="ckeditor-html-field__raw"
          value={stringValue}
          disabled={Boolean(readOnly)}
          spellCheck={false}
          style={{ minHeight: editorHeight }}
          onChange={(event) => setValue(event.target.value)}
        />
      ) : (
        <div
          id={fieldId}
          className="ckeditor-html-field__editor"
          style={
            {
              '--ckeditor-html-field-min-height': `${editorHeight}px`,
            } as CSSProperties
          }
        >
          {bundle ? (
            <bundle.CKEditor
              key={`${path}:${visualSeed.length}`}
              config={bundle.editorConfig}
              data={visualSeed}
              disabled={readOnly}
              editor={bundle.ClassicEditor}
              onReady={(editor: {
                model: { document: { on: (event: string, cb: () => void) => void } }
                getData: () => string
              }) => {
                // Ignore the initial model load / parse — that is what used to rewrite HTML on every Save.
                suppressWriteRef.current = true
                window.setTimeout(() => {
                  suppressWriteRef.current = false
                }, 250)
                editor.model.document.on('change:data', () => {
                  if (suppressWriteRef.current || readOnly) return
                  setValue(editor.getData())
                })
              }}
              onChange={() => {
                // Intentionally empty: persistence is handled in onReady change:data after suppress window.
              }}
            />
          ) : (
            <div className="ckeditor-html-field__loading">Loading visual editor...</div>
          )}
        </div>
      )}

      {showError && errorMessage ? <p className="field-error">{errorMessage}</p> : null}
      <style jsx global>{`
        .ckeditor-html-field__header {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          justify-content: space-between;
          margin-bottom: 0.35rem;
        }
        .ckeditor-html-field__mode-toggle {
          display: inline-flex;
          border: 1px solid var(--theme-elevation-150);
          border-radius: 6px;
          overflow: hidden;
        }
        .ckeditor-html-field__mode-toggle button {
          background: var(--theme-elevation-50);
          border: 0;
          color: var(--theme-elevation-800);
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          padding: 0.35rem 0.7rem;
        }
        .ckeditor-html-field__mode-toggle button.is-active {
          background: var(--theme-elevation-800);
          color: var(--theme-elevation-0);
        }
        .ckeditor-html-field__mode-toggle button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }
        .ckeditor-html-field__hint {
          margin-top: 0;
        }
        .ckeditor-html-field__raw {
          background: var(--theme-elevation-0);
          border: 1px solid var(--theme-elevation-150);
          border-radius: 4px;
          color: var(--theme-elevation-900);
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
          font-size: 12.5px;
          line-height: 1.45;
          padding: 0.75rem;
          resize: vertical;
          tab-size: 2;
          white-space: pre;
          width: 100%;
        }
        .ckeditor-html-field .ck-editor__editable_inline {
          min-height: var(--ckeditor-html-field-min-height);
        }
        .ckeditor-html-field .ck-content {
          color: #111827;
        }
        .ckeditor-html-field__loading {
          align-items: center;
          border: 1px solid var(--theme-elevation-150);
          border-radius: 4px;
          color: var(--theme-elevation-600);
          display: flex;
          min-height: var(--ckeditor-html-field-min-height);
          padding: 1rem;
        }
      `}</style>
    </div>
  )
}
