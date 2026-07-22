import type { TextareaField } from 'payload'

type CKEditorHtmlFieldOptions = Omit<TextareaField, 'type'> & {
  editorHeight?: number
  /** Prefer raw HTML for legacy embeds — visual mode can reformat on save. */
  defaultMode?: 'raw' | 'visual'
}

export function ckeditorHtmlField({
  admin,
  editorHeight,
  defaultMode = 'raw',
  ...field
}: CKEditorHtmlFieldOptions): TextareaField {
  return {
    ...field,
    type: 'textarea',
    admin: {
      ...admin,
      custom: {
        ...(admin?.custom || {}),
        editorHeight,
        defaultMode,
      },
      components: {
        ...(admin?.components || {}),
        Field: '@/components/admin/CKEditorHTMLField#CKEditorHTMLField',
      },
    },
  }
}
