import type { Block } from 'payload'

import { ckeditorHtmlField } from './ckeditorHtmlField'

const linkFields = [
  { name: 'label', type: 'text' },
  { name: 'href', type: 'text' },
] as const

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    {
      name: 'breadcrumbs',
      type: 'array',
      admin: { description: 'Optional trail above the title (matches includes/hero-inner.php).' },
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'href',
          type: 'text',
          admin: { description: 'URL for this crumb; omit on the last item (current page).' },
        },
      ],
    },
    {
      name: 'overlay',
      type: 'select',
      defaultValue: 'v5',
      options: [
        { label: 'Standard gradient', value: 'default' },
        { label: 'V5 (marketing)', value: 'v5' },
      ],
    },
    { name: 'eyebrow', type: 'text', admin: { description: 'Small label above the title.' } },
    { name: 'title', type: 'text', required: true },
    {
      name: 'titleIsHtml',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Trusted HTML only — renders title field as raw markup inside h1.' },
    },
    {
      name: 'heroTitleClass',
      type: 'text',
      admin: { description: 'Optional h1 class list (default: inner-hero-title).' },
    },
    { name: 'highlight', type: 'text', admin: { description: 'Second line with gradient styling.' } },
    { name: 'subtitle', type: 'textarea' },
    {
      name: 'subtitleIsHtml',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Trusted HTML only.' },
    },
    {
      name: 'metaHtml',
      type: 'textarea',
      admin: { description: 'Optional HTML below the title (e.g. meta row). Trusted admin content.' },
    },
    {
      name: 'backgroundType',
      type: 'select',
      defaultValue: 'video',
      options: [
        { label: 'Video', value: 'video' },
        { label: 'Image', value: 'image' },
      ],
      admin: {
        description: 'Choose whether this hero shows a looping video or a static image background.',
      },
    },
    {
      name: 'backgroundVideoFile',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
      admin: {
        description: 'Upload a video (MP4 recommended). Used when Background type = Video. Takes precedence over the URL field below.',
        condition: (_data, siblingData) => (siblingData?.backgroundType ?? 'video') === 'video',
      },
    },
    {
      name: 'backgroundVideo',
      type: 'text',
      admin: {
        description: 'Or paste a video URL/path (default: /legacy/images/media/Banner1.mp4). Ignored when an upload is set.',
        condition: (_data, siblingData) => (siblingData?.backgroundType ?? 'video') === 'video',
      },
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description: 'Upload an image. Used when Background type = Image. Takes precedence over the URL field below.',
        condition: (_data, siblingData) => siblingData?.backgroundType === 'image',
      },
    },
    {
      name: 'backgroundImageUrl',
      type: 'text',
      admin: {
        description: 'Or paste an image URL/path (e.g. /generic-banner.jpg). Ignored when an upload is set.',
        condition: (_data, siblingData) => siblingData?.backgroundType === 'image',
      },
    },
    {
      name: 'ctas',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text' },
        {
          name: 'variant',
          type: 'select',
          defaultValue: 'v5-primary',
          options: [
            { label: 'Primary (v5)', value: 'v5-primary' },
            { label: 'Outline (v5)', value: 'v5-outline' },
            { label: 'Primary', value: 'primary' },
            { label: 'Outline', value: 'outline' },
          ],
        },
      ],
    },
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Rich Text', plural: 'Rich Text Blocks' },
  fields: [{ name: 'content', type: 'richText', required: true }],
}

export const CTASectionBlock: Block = {
  slug: 'ctaSection',
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'title', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    { name: 'primaryCTA', type: 'group', fields: [...linkFields] },
    { name: 'secondaryCTA', type: 'group', fields: [...linkFields] },
  ],
}

export const CardGridBlock: Block = {
  slug: 'cardGrid',
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'title', type: 'text', required: true },
    {
      name: 'cards',
      type: 'array',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'image', type: 'relationship', relationTo: 'media' },
        { name: 'link', type: 'group', fields: [...linkFields] },
      ],
    },
  ],
}

export const FAQBlock: Block = {
  slug: 'faq',
  fields: [
    { name: 'title', type: 'text' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
}

export const TestimonialRowBlock: Block = {
  slug: 'testimonialRow',
  fields: [
    { name: 'title', type: 'text' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text' },
        { name: 'company', type: 'text' },
        { name: 'logo', type: 'relationship', relationTo: 'media' },
      ],
    },
  ],
}

export const LogoGridBlock: Block = {
  slug: 'logoGrid',
  fields: [
    { name: 'title', type: 'text' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'logo', type: 'relationship', relationTo: 'media' },
        { name: 'href', type: 'text' },
      ],
    },
  ],
}

export const TabbedServicesBlock: Block = {
  slug: 'tabbedServices',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'tabs',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
  ],
}

/** Full-width HTML (from legacy PHP or custom markup). Trusted admin-only content. */
/** “Trusted by” marquee row (index.php hero strip) — editable labels, no scripts */
export const TrustedByMarqueeBlock: Block = {
  slug: 'trustedByMarquee',
  labels: { singular: 'Trusted by marquee', plural: 'Trusted by marquees' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Trusted by' },
    {
      name: 'logos',
      type: 'array',
      minRows: 1,
      fields: [{ name: 'label', type: 'text', required: true }],
    },
  ],
}

/** White AI search strip (index.php figma-search-strip) */
export const AiSearchStripBlock: Block = {
  slug: 'aiSearchStrip',
  labels: { singular: 'AI search strip', plural: 'AI search strips' },
  fields: [
    {
      name: 'heading',
      type: 'textarea',
      required: true,
      admin: { description: 'Use a line break for two lines.' },
    },
    { name: 'placeholder', type: 'text', defaultValue: 'Please ask a question or initiate a search' },
  ],
}

export const CapabilityPortfolioBlock: Block = {
  slug: 'capabilityPortfolio',
  labels: { singular: 'Capability portfolio', plural: 'Capability portfolios' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'What we do' },
    { name: 'title', type: 'text', defaultValue: 'Capability portfolio', required: true },
    {
      name: 'cards',
      type: 'array',
      labels: { singular: 'Capability card', plural: 'Capability cards' },
      minRows: 1,
      admin: {
        description: 'Add, remove, or reorder capability cards shown on /capabilities. Fully editable — not auto-generated.',
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'excerpt', type: 'textarea' },
        {
          name: 'href',
          type: 'text',
          required: true,
          admin: { description: 'Link target, e.g. /capability/ai-and-ml-services' },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Card image (upload). Used before legacy URL below.' },
        },
        {
          name: 'legacyImageUrl',
          type: 'text',
          admin: {
            description: 'Optional image path/URL when no upload is set, e.g. /legacy/images/services-industries/services/AI-and-Machine-Learning.jpg',
          },
        },
      ],
    },
  ],
}

export const HtmlEmbedBlock: Block = {
  slug: 'htmlEmbed',
  labels: { singular: 'HTML embed', plural: 'HTML embeds' },
  fields: [
    {
      name: 'label',
      type: 'text',
      admin: { description: 'Editorial label (not shown on site).' },
    },
    ckeditorHtmlField({
      name: 'html',
      required: true,
      validate: () => true,
      editorHeight: 520,
      admin: {
        rows: 14,
        description:
          'HTML editor with source view. Keep existing section classes/markup; scripts belong in public/legacy/js.',
      },
    }),
    {
      name: 'fullBleed',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'When on, no outer container wrapper (use for full-width homepage sections).' },
    },
  ],
}

export const pageLayoutBlocks = [
  HeroBlock,
  TrustedByMarqueeBlock,
  AiSearchStripBlock,
  RichTextBlock,
  CTASectionBlock,
  CardGridBlock,
  FAQBlock,
  TestimonialRowBlock,
  LogoGridBlock,
  TabbedServicesBlock,
  CapabilityPortfolioBlock,
  HtmlEmbedBlock,
]
