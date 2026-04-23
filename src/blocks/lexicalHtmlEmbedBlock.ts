import type { Block } from 'payload'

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
    {
      name: 'html',
      type: 'textarea',
      required: true,
      validate: () => true,
      admin: {
        rows: 12,
        description: 'Markup only (no script tags). For homepage IP tabs use /legacy/js/home-unique-ip.js.',
      },
    },
  ],
}
