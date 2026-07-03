import { extractFaqSectionFromHtml, isFaqHeadingText } from '@/lib/faqAccordionHtml'

type AnyBlock = Record<string, unknown>

export function isLegacyFaqEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return (
    html.includes('article-faq-accordion') ||
    html.includes('article-faq-section') ||
    html.includes('sd-faq-section') ||
    /faq|frequently asked/i.test(label) ||
    (/faq|frequently asked/i.test(html) && /<h[1-6]/i.test(html))
  )
}

export function buildFaqBlockFromHtml(html: string): AnyBlock | null {
  const { faq } = extractFaqSectionFromHtml(html)
  if (!faq?.items?.length) {
    if (!/faq|frequently asked/i.test(html)) return null
    return null
  }
  return {
    blockType: 'faq',
    blockName: 'FAQ',
    title: faq.title || 'Frequently Asked Questions',
    items: faq.items.map((item) => ({
      question: item.question,
      answer: item.answer,
    })),
  }
}

export function migrateLayoutFaqBlock(layout: unknown): { layout: AnyBlock[]; changed: boolean } {
  if (!Array.isArray(layout)) return { layout: [], changed: false }
  let changed = false
  const next: AnyBlock[] = []

  for (const block of layout) {
    if (isLegacyFaqEmbed(block)) {
      const faqBlock = buildFaqBlockFromHtml(String((block as AnyBlock).html || ''))
      if (faqBlock) {
        next.push(faqBlock)
        changed = true
        continue
      }
    }
    next.push(block as AnyBlock)
  }

  return { layout: next, changed }
}

/** True when embed is only FAQ markup (safe to drop after faq block exists). */
export function isFaqOnlyEmbed(block: unknown): boolean {
  if (!isLegacyFaqEmbed(block)) return false
  const html = String((block as AnyBlock).html || '')
  const { faq, before, after } = extractFaqSectionFromHtml(html)
  if (!faq?.items?.length) return false
  const leftover = `${before}${after}`.replace(/\s+/g, '').trim()
  return leftover.length < 40
}

export { isFaqHeadingText }
