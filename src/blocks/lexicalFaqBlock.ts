import type { Block } from 'payload'

/**
 * Rich-text (Lexical) block — structured FAQ section with collapsible accordion on the site.
 */
export const lexicalFaqBlock: Block = {
  slug: 'lexicalFaq',
  interfaceName: 'LexicalFaqBlock',
  labels: { singular: 'FAQ section', plural: 'FAQ sections' },
  fields: [
    {
      name: 'title',
      type: 'text',
      defaultValue: 'FAQ',
      admin: { description: 'Section heading shown above the accordion.' },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        { name: 'question', type: 'text', required: true },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
          admin: { rows: 4 },
        },
      ],
    },
  ],
}
