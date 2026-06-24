'use client'

import { useField } from '@payloadcms/ui'
import 'ckeditor5/ckeditor5.css'

import type { TextareaFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

type Props = TextareaFieldClientProps & {
  field: TextareaFieldClientProps['field'] & {
    admin?: TextareaFieldClientProps['field']['admin'] & {
      custom?: {
        editorHeight?: number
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
    htmlEmbed: {
      showPreviews: true,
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
  const stringValue = typeof value === 'string' ? value : ''

  useEffect(() => {
    let mounted = true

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
  }, [])

  return (
    <div className={`field-type textarea ckeditor-html-field${showError ? ' error' : ''}`}>
      <label className="field-label" htmlFor={`field-${path}`}>
        {label}
        {field?.required ? <span className="required">*</span> : null}
      </label>
      {description ? <p className="field-description">{description}</p> : null}
      {value && typeof value !== 'string' ? (
        <p className="field-description" style={{ color: 'var(--theme-error-500)' }}>
          This field still contains legacy Lexical JSON. Run the mainContent HTML migration before editing.
        </p>
      ) : null}
      <div
        id={`field-${path}`}
        className="ckeditor-html-field__editor"
        style={
          {
            '--ckeditor-html-field-min-height': `${editorHeight}px`,
          } as CSSProperties
        }
      >
        {bundle ? (
          <bundle.CKEditor
            config={bundle.editorConfig}
            data={stringValue}
            disabled={readOnly}
            editor={bundle.ClassicEditor}
            onChange={(_: unknown, editor: { getData: () => string }) => {
              setValue(editor.getData())
            }}
          />
        ) : (
          <div className="ckeditor-html-field__loading">Loading HTML editor...</div>
        )}
      </div>
      {showError && errorMessage ? <p className="field-error">{errorMessage}</p> : null}
      <style jsx global>{`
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
