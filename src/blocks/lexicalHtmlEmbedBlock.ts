import type { Block } from 'payload'

import { ckeditorHtmlField } from '../fields/ckeditorHtmlField'

/**
 * Rich-text (Lexical) block — appears under “+” / blocks in the Main page body visual editor.
 * Renders trusted HTML on the site (no <script>; use public/legacy/js for behavior).
 */
export const lexicalHtmlEmbedBlock: Block = {
  slug: 'lexicalHtmlEmbed',
  interfaceName: 'LexicalHtmlEmbedBlock',
  labels: { singular: 'HTML section', plural: 'HTML sections' },
  fields: [
    {
      name: 'label',
      type: 'text',
      admin: { description: 'Optional label shown in the editor list.' },
    },
    ckeditorHtmlField({
      name: 'html',
      required: true,
      validate: () => true,
      editorHeight: 520,
      admin: {
        rows: 12,
        description:
          'HTML editor with source view. Keep existing section classes/markup; scripts belong in public/legacy/js.',
      },
    }),
  ],
}
