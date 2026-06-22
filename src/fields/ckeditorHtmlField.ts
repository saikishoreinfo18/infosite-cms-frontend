import type { TextareaField } from 'payload'

type CKEditorHtmlFieldOptions = Omit<TextareaField, 'type'> & {
  editorHeight?: number
}

export function ckeditorHtmlField({ admin, editorHeight, ...field }: CKEditorHtmlFieldOptions): TextareaField {
  return {
    ...field,
    type: 'textarea',
    admin: {
      ...admin,
      custom: {
        ...(admin?.custom || {}),
        editorHeight,
      },
      components: {
        ...(admin?.components || {}),
        Field: '@/components/admin/CKEditorHTMLField#CKEditorHTMLField',
      },
    },
  }
}
