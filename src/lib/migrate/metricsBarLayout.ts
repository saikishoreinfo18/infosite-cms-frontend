type AnyBlock = Record<string, unknown>

export type MetricsBarItem = {
  value: string
  label: string
  description?: string
}

export function parseMetricsBarFromHtml(html: string): MetricsBarItem[] {
  const items: MetricsBarItem[] = []
  const re =
    /<div class="sd-metric"[^>]*>[\s\S]*?<span class="sd-metric-val"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<span class="sd-metric-key"[^>]*>([\s\S]*?)<\/span>[\s\S]*?(?:<p class="sd-metric-desc"[^>]*>([\s\S]*?)<\/p>)?/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(html))) {
    const value = stripTags(match[1])
    const label = stripTags(match[2])
    const description = match[3] ? stripTags(match[3]) : ''
    if (value && label) items.push({ value, label, description: description || undefined })
  }
  return items
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

export function isLegacyMetricsHtmlEmbed(block: unknown): boolean {
  if (!block || typeof block !== 'object') return false
  const row = block as AnyBlock
  if (row.blockType !== 'htmlEmbed') return false
  const html = String(row.html || '')
  const label = String(row.label || row.blockName || '')
  return html.includes('sd-metrics-bar') || label === 'Impact metrics'
}

export function layoutHasMetricsBar(layout: unknown): boolean {
  if (!Array.isArray(layout)) return false
  return layout.some((b) => b && typeof b === 'object' && (b as AnyBlock).blockType === 'metricsBar')
}

export function buildMetricsBarBlock(items: MetricsBarItem[]): AnyBlock {
  return {
    blockType: 'metricsBar',
    blockName: 'Impact metrics',
    items: items.map((item) => ({
      value: item.value,
      label: item.label,
      description: item.description || '',
    })),
  }
}

/** Replace first legacy metrics embed; drop duplicate metrics embeds. */
export function migrateLayoutMetricsBar(layout: unknown[], items: MetricsBarItem[]): AnyBlock[] {
  const next: AnyBlock[] = []
  let replaced = false

  for (const block of layout) {
    if (!block || typeof block !== 'object') {
      next.push(block as AnyBlock)
      continue
    }
    const row = block as AnyBlock
    if (isLegacyMetricsHtmlEmbed(row)) {
      if (!replaced && items.length) {
        next.push(buildMetricsBarBlock(items))
        replaced = true
      }
      continue
    }
    if (row.blockType === 'metricsBar') {
      if (!replaced) {
        next.push(row)
        replaced = true
      }
      continue
    }
    next.push(row)
  }

  if (!replaced && items.length) next.push(buildMetricsBarBlock(items))
  return next
}
