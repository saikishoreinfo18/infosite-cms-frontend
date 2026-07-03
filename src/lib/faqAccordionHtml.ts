import * as cheerio from 'cheerio'
import type { CheerioAPI } from 'cheerio'

export type FaqItem = {
  question: string
  answer: string
}

export type FaqSection = {
  eyebrow?: string
  title: string
  items: FaqItem[]
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function faqAccordionId(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return `article-faq-${Math.abs(hash)}`
}

export function isFaqHeadingText(text: string): boolean {
  const normalized = text.replace(/\s+/g, ' ').trim().toLowerCase()
  return (
    normalized === 'faq' ||
    normalized === 'faqs' ||
    normalized.startsWith('frequently asked questions') ||
    normalized === 'frequently asked question'
  )
}

function cleanFaqQuestion(question: string): string {
  return question.replace(/^\d+[:.)]\s*/, '').trim()
}

function cleanFaqAnswer(answer: string): string {
  return answer.replace(/^["'\s]*a:\s*/i, '').trim()
}

function parseFaqParagraph(paragraph: cheerio.Cheerio<any>): FaqItem | null {
  const strong = paragraph.find('strong,b').first()
  let question = ''
  let answer = ''

  if (strong.length) {
    question = strong.text().trim()
    const clone = paragraph.clone()
    clone.find('strong,b').first().remove()
    answer = clone.text().trim()
  } else {
    const full = paragraph.text().replace(/\s+/g, ' ').trim()
    const match = full.match(/^(\d+[:.)]\s*)?(.+?)\s+a:\s*(.+)$/i)
    if (!match) return null
    question = match[2].trim()
    answer = match[3].trim()
  }

  question = cleanFaqQuestion(question)
  answer = cleanFaqAnswer(answer)
  if (!question || !answer) return null
  return { question, answer }
}

function collectFaqItemsAfterHeading(_$: CheerioAPI, heading: cheerio.Cheerio<any>): FaqItem[] {
  const items: FaqItem[] = []
  let next = heading.next()

  while (next.length && !next.is('h1,h2,h3,h4,h5,h6')) {
    if (next.is('p')) {
      const item = parseFaqParagraph(next)
      if (item) items.push(item)
    }
    next = next.next()
  }

  return items
}

export function renderArticleFaqAccordionHtml({
  title = 'FAQ',
  items,
  accordionId,
}: {
  title?: string | null
  items: FaqItem[]
  accordionId?: string
}): string {
  if (!items.length) return ''

  const id =
    accordionId ||
    faqAccordionId(
      items.map((item) => `${item.question}|${item.answer}`).join('::') + (title || 'FAQ'),
    )
  const heading = escapeHtml((title || 'FAQ').trim() || 'FAQ')

  const rows = items
    .map((item, index) => {
      const collapseId = `${id}-item-${index}`
      const question = escapeHtml(item.question)
      const answer = escapeHtml(item.answer).replace(/\n/g, '<br />')
      return `<div class="accordion-item article-faq-accordion__item">
  <h3 class="accordion-header" id="${collapseId}-heading">
    <button
      class="accordion-button collapsed article-faq-accordion__button"
      type="button"
      data-bs-toggle="collapse"
      data-bs-target="#${collapseId}"
      aria-expanded="false"
      aria-controls="${collapseId}"
    >${question}</button>
  </h3>
  <div
    id="${collapseId}"
    class="accordion-collapse collapse"
    aria-labelledby="${collapseId}-heading"
    data-bs-parent="#${id}"
  >
    <div class="accordion-body article-faq-accordion__body">${answer}</div>
  </div>
</div>`
    })
    .join('\n')

  return `<section class="article-faq-section">
  <h2 class="article-faq-section__title">${heading}</h2>
  <div class="accordion accordion-flush article-faq-accordion" id="${id}">
${rows}
  </div>
</section>`
}

export function transformLegacyFaqInHtml(html: string): string {
  if (!html || !/faq|frequently asked/i.test(html)) return html

  const $ = cheerio.load(`<div id="faq-transform-root">${html}</div>`)
  const root = $('#faq-transform-root')
  const headings = root.find('h1,h2,h3,h4,h5,h6').toArray()

  for (const headingEl of headings) {
    const heading = $(headingEl)
    const title = heading.text().trim()
    if (!isFaqHeadingText(title)) continue

    const items = collectFaqItemsAfterHeading($, heading)
    if (!items.length) continue

    const accordionHtml = renderArticleFaqAccordionHtml({ title, items })
    const toRemove: cheerio.Cheerio<any>[] = [heading]
    let next = heading.next()
    while (next.length && !next.is('h1,h2,h3,h4,h5,h6')) {
      if (next.is('p') && parseFaqParagraph(next)) {
        toRemove.push(next)
      }
      next = next.next()
    }

    heading.before(accordionHtml)
    toRemove.forEach((node) => node.remove())
  }

  return root.html() || html
}

function collectSdFaqItems($: CheerioAPI, root: cheerio.Cheerio<any>): FaqItem[] {
  const items: FaqItem[] = []
  root.find('.sd-faq-section .accordion-item, .accordion-item').each((_, el) => {
    const item = $(el)
    const question = item.find('.accordion-button').first().text().replace(/\s+/g, ' ').trim()
    const answer = item.find('.accordion-body').first().text().replace(/\s+/g, ' ').trim()
    if (!question || !answer) return
    items.push({ question: cleanFaqQuestion(question), answer: cleanFaqAnswer(answer) })
  })
  return items
}

function parseSdFaqSection($: CheerioAPI, root: cheerio.Cheerio<any>): FaqSection | null {
  const section = root.find('.sd-faq-section').first()
  if (!section.length) return null

  const items = collectSdFaqItems($, section)
  if (!items.length) return null

  const title =
    section.find('.sd-section-title, h2').first().text().replace(/\s+/g, ' ').trim() ||
    section.find('h1,h2,h3,h4,h5,h6').first().text().replace(/\s+/g, ' ').trim() ||
    'FAQ'
  const eyebrow = section.find('.sd-eyebrow').first().text().replace(/\s+/g, ' ').trim() || undefined

  return { title, eyebrow, items }
}

export function extractFaqSectionFromHtml(html: string): {
  before: string
  faq: FaqSection | null
  after: string
} {
  if (!html || !/faq|frequently asked/i.test(html)) {
    return { before: html, faq: null, after: '' }
  }

  const $ = cheerio.load(`<div id="faq-split-root">${html}</div>`)
  const root = $('#faq-split-root')

  const sdFaq = parseSdFaqSection($, root)
  if (sdFaq) {
    return { before: '', faq: sdFaq, after: '' }
  }

  const heading = root
    .find('h1,h2,h3,h4,h5,h6')
    .filter((_, el) => isFaqHeadingText($(el).text()))
    .first()

  if (!heading.length) {
    return { before: html, faq: null, after: '' }
  }

  const items = collectFaqItemsAfterHeading($, heading)
  if (!items.length) {
    return { before: html, faq: null, after: '' }
  }

  const title = heading.text().trim() || 'FAQ'
  const before = heading
    .prevAll()
    .toArray()
    .reverse()
    .map((el) => $.html(el))
    .join('')

  const afterParts: string[] = []
  let next = heading.next()
  let skippingFaqParagraphs = true
  while (next.length) {
    if (next.is('p') && skippingFaqParagraphs && parseFaqParagraph(next)) {
      next = next.next()
      continue
    }
    skippingFaqParagraphs = false
    afterParts.push($.html(next))
    next = next.next()
  }

  return {
    before: before.trim(),
    faq: { title, items },
    after: afterParts.join('').trim(),
  }
}

function lexicalNodeText(node: Record<string, unknown>): string {
  if (node.type === 'text' && typeof node.text === 'string') return node.text
  if (Array.isArray(node.children)) {
    return node.children.map((child) => lexicalNodeText(child as Record<string, unknown>)).join('')
  }
  return ''
}

function isLexicalFaqHeadingNode(node: unknown): node is Record<string, unknown> {
  if (!node || typeof node !== 'object') return false
  const n = node as Record<string, unknown>
  if (n.type !== 'heading') return false
  const tag = typeof n.tag === 'string' ? n.tag : 'h2'
  if (!['h1', 'h2', 'h3', 'h4'].includes(tag)) return false
  return isFaqHeadingText(lexicalNodeText(n))
}

function parseLexicalFaqParagraph(node: Record<string, unknown>): FaqItem | null {
  if (node.type !== 'paragraph' || !Array.isArray(node.children)) return null

  const children = node.children as Array<Record<string, unknown>>
  let question = ''
  let answer = ''

  const first = children[0]
  if (first?.type === 'text' && typeof first.text === 'string') {
    const isBold = Number(first.format || 0) & 1
    if (isBold) {
      question = first.text.trim()
      answer = children
        .slice(1)
        .map((child) => lexicalNodeText(child))
        .join('')
        .trim()
    }
  }

  if (!question || !answer) {
    const full = lexicalNodeText(node).replace(/\s+/g, ' ').trim()
    const match = full.match(/^(\d+[:.)]\s*)?(.+?)\s+a:\s*(.+)$/i)
    if (!match) return null
    question = match[2].trim()
    answer = match[3].trim()
  }

  question = cleanFaqQuestion(question)
  answer = cleanFaqAnswer(answer)
  if (!question || !answer) return null
  return { question, answer }
}

export function createLexicalFaqBlockNode({
  title,
  items,
  id,
}: {
  title: string
  items: FaqItem[]
  id?: string
}) {
  return {
    type: 'block',
    format: '',
    version: 2,
    fields: {
      ...(id ? { id } : {}),
      blockType: 'lexicalFaq',
      title: title || 'FAQ',
      items,
    },
  }
}

export function transformLexicalFaqContent(content: unknown): { changed: boolean; content: unknown } {
  if (!content || typeof content !== 'object') return { changed: false, content }
  const root = (content as { root?: { children?: unknown[] } }).root
  if (!root?.children?.length) return { changed: false, content }

  const children = [...root.children]
  const newChildren: unknown[] = []
  let changed = false
  let index = 0

  while (index < children.length) {
    const node = children[index]
    if (!node || typeof node !== 'object') {
      newChildren.push(node)
      index += 1
      continue
    }

    const block = node as Record<string, unknown>
    if (block.type === 'block' && (block.fields as Record<string, unknown>)?.blockType === 'lexicalHtmlEmbed') {
      const fields = block.fields as Record<string, unknown>
      const html = typeof fields.html === 'string' ? fields.html : ''
      const split = extractFaqSectionFromHtml(html)
      if (split.faq) {
        changed = true
        if (split.before) {
          newChildren.push({
            ...block,
            fields: { ...fields, html: split.before, label: fields.label || 'Content' },
          })
        }
        newChildren.push(
          createLexicalFaqBlockNode({
            title: split.faq.title,
            items: split.faq.items,
            id: typeof fields.id === 'string' ? `${fields.id}-faq` : undefined,
          }),
        )
        if (split.after) {
          newChildren.push({
            ...block,
            fields: { ...fields, html: split.after, label: fields.label || 'Content (continued)' },
          })
        }
        index += 1
        continue
      }
    }

    if (isLexicalFaqHeadingNode(node)) {
      const title = lexicalNodeText(node as Record<string, unknown>)
      const items: FaqItem[] = []
      let consumed = 0
      for (let j = index + 1; j < children.length; j += 1) {
        const sibling = children[j]
        if (!sibling || typeof sibling !== 'object') break
        const siblingNode = sibling as Record<string, unknown>
        if (siblingNode.type === 'heading') break
        if (siblingNode.type !== 'paragraph') break
        const item = parseLexicalFaqParagraph(siblingNode)
        if (!item) break
        items.push(item)
        consumed += 1
      }

      if (items.length) {
        changed = true
        newChildren.push(createLexicalFaqBlockNode({ title, items }))
        index += 1 + consumed
        continue
      }
    }

    newChildren.push(node)
    index += 1
  }

  if (!changed) return { changed: false, content }
  return {
    changed: true,
    content: {
      ...(content as object),
      root: {
        ...root,
        children: newChildren,
      },
    },
  }
}
