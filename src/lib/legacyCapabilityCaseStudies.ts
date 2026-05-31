import fs from 'node:fs'
import path from 'node:path'

import { CAPABILITY_FOLDER_TO_ROUTE } from '@/lib/legacyCapabilityApproachSteps'
import { ensureLegacyPath } from '@/lib/legacyAssetUrl'
import {
  extractHeroImageFromCaseStudyHtml,
  findCaseStudyHtmlPath,
  publishLegacyAssetToPublicDir,
} from '@/lib/legacyAssetUrl.server'

const ROUTE_TO_FOLDER = Object.fromEntries(
  Object.entries(CAPABILITY_FOLDER_TO_ROUTE).map(([folder, route]) => [route, folder]),
) as Record<string, string>

const DEFAULT_CASE_IMAGE = '/legacy/images/placeholders/mega-card-placeholder.svg'

export type LegacyCapabilityCaseStudy = {
  title: string
  description: string
  href: string
  image: string
  alt: string
  tag: string
}

type RawCaseStudy = {
  title?: string
  description?: string
  link?: string
  path?: string
  tag?: string | string[]
}

type CatalogEntry = { href: string; image: string; title: string; imageSource?: string; htmlPath?: string }

function cleanText(value: unknown): string {
  if (typeof value === 'string') return value.replace(/\s+/g, ' ').trim()
  if (Array.isArray(value)) {
    return value
      .map((part) => cleanText(part))
      .filter(Boolean)
      .join(' ')
  }
  if (value && typeof value === 'object' && 'text' in value) {
    return cleanText(String((value as { text?: unknown }).text || ''))
  }
  return cleanText(String(value ?? ''))
}

function normalizeTitle(value: string): string {
  return cleanText(value).toLowerCase()
}

function extractBalancedLiteral(source: string, startIndex: number): string {
  const open = source[startIndex]
  const close = open === '{' ? '}' : ']'
  let depth = 0
  let inSingle = false
  let inDouble = false
  let inTemplate = false
  let escaped = false

  for (let i = startIndex; i < source.length; i += 1) {
    const ch = source[i]
    if (escaped) {
      escaped = false
      continue
    }
    if (ch === '\\') {
      escaped = true
      continue
    }
    if (!inDouble && !inTemplate && ch === "'") {
      inSingle = !inSingle
      continue
    }
    if (!inSingle && !inTemplate && ch === '"') {
      inDouble = !inDouble
      continue
    }
    if (!inSingle && !inDouble && ch === '`') {
      inTemplate = !inTemplate
      continue
    }
    if (inSingle || inDouble || inTemplate) continue
    if (ch === open) depth += 1
    if (ch === close) {
      depth -= 1
      if (depth === 0) return source.slice(startIndex, i + 1)
    }
  }
  throw new Error('Unterminated literal')
}

function extractConstLiteral(source: string, constName: string): string {
  const token = `const ${constName}`
  const start = source.indexOf(token)
  if (start === -1) throw new Error(`Missing const ${constName}`)
  const eq = source.indexOf('=', start)
  if (eq === -1) throw new Error(`Missing "=" for const ${constName}`)
  const litStart = source.slice(eq + 1).search(/[\[{]/)
  if (litStart === -1) throw new Error(`Missing literal for const ${constName}`)
  const index = eq + 1 + litStart
  return extractBalancedLiteral(source, index)
}

function evaluateLiteral<T>(literal: string): T {
  return Function(`"use strict"; return (${literal});`)() as T
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

function readIfExists(filePath: string): string {
  if (!fs.existsSync(filePath)) return ''
  return fs.readFileSync(filePath, 'utf8')
}

function getFilesByPattern(dir: string, pattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => pattern.test(name))
    .map((name) => path.join(dir, name))
}

export function toCaseStudySlug(link?: string, pathValue?: string): string | null {
  const raw = cleanText(link || pathValue || '')
  if (!raw || raw === '#') return null
  const cleaned = raw.replace(/^\/+/, '').replace(/^case-study\//i, '').replace(/\/+$/, '')
  return cleaned || null
}

export function toCaseStudyHref(slug: string): string {
  return `/case-studies/${slug}`
}

function resolveImageForSlug(slug: string | null, catalogEntry?: CatalogEntry): string {
  const imageSlug = slug || 'case-study'

  if (slug) {
    const hero = extractHeroImageFromCaseStudyHtml(slug)
    if (hero) {
      return publishLegacyAssetToPublicDir({
        slug: imageSlug,
        assetPath: hero.src,
        contextFilePath: hero.htmlPath,
      })
    }
  }

  if (catalogEntry?.imageSource) {
    return publishLegacyAssetToPublicDir({
      slug: imageSlug,
      assetPath: catalogEntry.imageSource,
      contextFilePath: catalogEntry.htmlPath,
    })
  }

  return DEFAULT_CASE_IMAGE
}

let catalogCache: { bySlug: Map<string, CatalogEntry>; byTitle: Map<string, CatalogEntry> } | null = null

function loadCaseStudyCatalog() {
  if (catalogCache) return catalogCache

  const bySlug = new Map<string, CatalogEntry>()
  const byTitle = new Map<string, CatalogEntry>()

  const filePath = ensureLegacyPath('src', 'components', 'Case-Studies', 'caseStudiesData.js')
  const source = readIfExists(filePath)
  if (source) {
    const literal = safe(() => extractConstLiteral(source, 'caseStudies'), '')
    if (literal.startsWith('[')) {
      const rows = safe(
        () => evaluateLiteral<Array<{ title?: string; img?: string; link?: string }>>(literal),
        [],
      )
      for (const row of rows) {
        const slug = toCaseStudySlug(row.link)
        if (!slug) continue
        const htmlPath = findCaseStudyHtmlPath(slug) || undefined
        const entry: CatalogEntry = {
          title: cleanText(row.title || slug),
          href: toCaseStudyHref(slug),
          image: DEFAULT_CASE_IMAGE,
          imageSource: cleanText(row.img || ''),
          htmlPath,
        }
        entry.image = resolveImageForSlug(slug, entry)
        bySlug.set(slug.toLowerCase(), entry)
        if (entry.title) byTitle.set(normalizeTitle(entry.title), entry)
      }
    }
  }

  catalogCache = { bySlug, byTitle }
  return catalogCache
}

function resolveCaseStudyMeta(raw: RawCaseStudy): LegacyCapabilityCaseStudy | null {
  const title = cleanText(raw.title || '')
  if (!title) return null

  const catalog = loadCaseStudyCatalog()
  const slug = toCaseStudySlug(raw.link, raw.path)
  const catalogBySlug = slug ? catalog.bySlug.get(slug.toLowerCase()) : undefined
  const catalogByTitle = catalog.byTitle.get(normalizeTitle(title))

  const href = slug
    ? toCaseStudyHref(slug)
    : catalogByTitle?.href || catalogBySlug?.href || '/case-studies'

  const catalogEntry = catalogBySlug || catalogByTitle
  const hrefSlug = slug || (catalogEntry?.href.match(/\/case-studies\/([^/?#]+)/)?.[1] ?? null)
  const image = resolveImageForSlug(hrefSlug, catalogEntry)
  const description = cleanText(raw.description || '')

  return {
    title,
    description,
    href,
    image,
    alt: `${title} case study`,
    tag: 'Case Study',
  }
}

function extractRawCaseStudies(dir: string): RawCaseStudy[] {
  const filePath = getFilesByPattern(dir, /CaseStudyData\.js$/i)[0]
  if (!filePath) return []
  const source = readIfExists(filePath)
  if (!source) return []
  const literal = safe(() => extractConstLiteral(source, 'caseStudies'), '')
  if (!literal.startsWith('[')) return []
  return safe(() => evaluateLiteral<RawCaseStudy[]>(literal), [])
}

export function loadLegacyCaseStudiesForRoute(routeSlug: string): LegacyCapabilityCaseStudy[] {
  const folder = ROUTE_TO_FOLDER[routeSlug]
  if (!folder) return []

  const dir = ensureLegacyPath('src', 'components', 'Capabilities', folder)
  if (!fs.existsSync(dir)) return []

  return extractRawCaseStudies(dir)
    .map(resolveCaseStudyMeta)
    .filter((item): item is LegacyCapabilityCaseStudy => Boolean(item))
}

export function listCapabilityRoutesWithLegacyCaseStudies(): string[] {
  return Object.values(CAPABILITY_FOLDER_TO_ROUTE).filter((route) => loadLegacyCaseStudiesForRoute(route).length > 0)
}
