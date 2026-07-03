import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export type HomeLegacyHtmlBlock = {
  blockType: 'htmlEmbed'
  blockName: string
  label: string
  html: string
  fullBleed: true
}

const seedDir = path.dirname(fileURLToPath(import.meta.url))

export function loadHomeIndexHtml(): string | null {
  const p = path.join(seedDir, '../../seed/snippets/home-from-index.html')
  try {
    const s = fs.readFileSync(p, 'utf8')
    return s.trim() ? s : null
  } catch {
    return null
  }
}

function toSectionLabel(commentLines: string[], index: number): string {
  const raw =
    [...commentLines]
      .reverse()
      .map((line) => line.replace(/^<!--\s*|\s*-->$/g, '').trim())
      .find((line) => line && !line.toLowerCase().includes('custom styles')) || `Homepage section ${index + 1}`

  return raw.replace(/\s+/g, ' ').trim()
}

/** Split home-from-index.html into the four legacy htmlEmbed blocks (hero, AI search, unique IP, glass wrap). */
export function splitHomeIntoLegacyBlocks(html: string): HomeLegacyHtmlBlock[] {
  const lines = html.split(/\r?\n/)
  const blocks: HomeLegacyHtmlBlock[] = []

  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()

    if (!line.startsWith('<section')) {
      i += 1
      continue
    }

    let start = i
    while (start > 0 && lines[start - 1].trim().startsWith('<!--')) {
      start -= 1
    }

    let depth = 0
    let end = i
    for (; end < lines.length; end += 1) {
      const current = lines[end]
      const opens = current.match(/<section\b/g)?.length ?? 0
      const closes = current.match(/<\/section>/g)?.length ?? 0
      depth += opens - closes
      if (depth === 0) break
    }

    const chunkLines = lines.slice(start, end + 1)
    const commentLines = lines.slice(start, i).filter((entry) => entry.trim().startsWith('<!--'))

    blocks.push({
      blockType: 'htmlEmbed',
      blockName: toSectionLabel(commentLines, blocks.length),
      label: toSectionLabel(commentLines, blocks.length),
      html: chunkLines.join('\n').trim(),
      fullBleed: true,
    })

    i = end + 1
  }

  return blocks
}

export function buildHomeLegacyLayoutFromSnippet(): HomeLegacyHtmlBlock[] {
  const html = loadHomeIndexHtml()
  if (!html) throw new Error('home-from-index.html not found')
  return splitHomeIntoLegacyBlocks(html)
}
