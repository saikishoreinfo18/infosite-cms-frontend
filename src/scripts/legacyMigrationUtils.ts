import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { getPayload } from 'payload'

import { loadDotEnv } from './s3MigrationUtils'

type PayloadClient = Awaited<ReturnType<typeof getPayload>>

export const LEGACY_ROOT =
  process.env.LEGACY_SITE_ROOT || 'd:/xampp/htdocs/infoservices-nextjs-master'

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
}

export function ensureLegacyPath(...parts: string[]) {
  return path.join(LEGACY_ROOT, ...parts)
}

export function readText(filePath: string): string {
  return fs.readFileSync(filePath, 'utf8')
}

export function loadJson<T>(filePath: string): T {
  return JSON.parse(readText(filePath)) as T
}

export async function loadModuleDefault<T>(filePath: string): Promise<T> {
  const mod = await import(pathToFileURL(filePath).href)
  return (mod.default ?? mod) as T
}

export async function loadModule<T extends object>(filePath: string): Promise<T> {
  return (await import(pathToFileURL(filePath).href)) as T
}

export function buildLexicalFromHtml(html: string, label = 'Legacy migration') {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'block',
          format: '',
          version: 2,
          fields: {
            blockType: 'lexicalHtmlEmbed',
            label,
            html,
          },
        },
      ],
    },
  } as unknown as Record<string, unknown>
}

export function cleanText(input?: string | null): string {
  if (!input) return ''
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function toAbsoluteLegacyAsset(assetPath: string, currentFilePath?: string): string | null {
  if (!assetPath) return null
  if (/^https?:\/\//i.test(assetPath)) return assetPath
  if (assetPath.startsWith('/')) return ensureLegacyPath('public', assetPath.replace(/^\/+/, ''))
  if (assetPath.startsWith('../') || assetPath.startsWith('./')) {
    const base = currentFilePath ? path.dirname(currentFilePath) : ensureLegacyPath('public')
    return path.resolve(base, assetPath)
  }
  return ensureLegacyPath('public', assetPath)
}

function guessMime(filename: string, headerContentType?: string | null): string {
  if (headerContentType && headerContentType !== 'application/octet-stream') {
    const trimmed = headerContentType.split(';')[0].trim()
    if (trimmed) return trimmed
  }
  const ext = path.extname(filename).toLowerCase()
  return EXT_TO_MIME[ext] || 'application/octet-stream'
}

function mediaDedupeKey(source: string) {
  return source.startsWith('http') ? source : `file://${path.resolve(source)}`
}

async function readBinarySource(source: string): Promise<{ buffer: Buffer; contentType: string | null; filename: string }> {
  if (source.startsWith('http')) {
    const res = await fetch(source, { redirect: 'follow' })
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${source}`)
    const buffer = Buffer.from(await res.arrayBuffer())
    const urlName = path.basename(new URL(source).pathname) || 'asset'
    return { buffer, contentType: res.headers.get('content-type'), filename: urlName }
  }

  if (!fs.existsSync(source)) throw new Error(`missing file ${source}`)
  const buffer = fs.readFileSync(source)
  return { buffer, contentType: null, filename: path.basename(source) }
}

export async function ensureMediaForSource(
  payload: PayloadClient,
  sourceRaw: string | null | undefined,
  fallbackAlt: string,
  cache: Map<string, number | string>,
  currentFilePath?: string,
): Promise<number | string | null> {
  if (!sourceRaw) return null
  const source = toAbsoluteLegacyAsset(sourceRaw, currentFilePath)
  if (!source) return null
  const dedupe = mediaDedupeKey(source)
  if (cache.has(dedupe)) return cache.get(dedupe)!

  const existing = await payload.find({
    collection: 'media',
    where: { legacyImageUrl: { equals: dedupe } } as never,
    limit: 1,
  })
  if (existing.docs[0]) {
    const id = existing.docs[0].id as number | string
    cache.set(dedupe, id)
    return id
  }

  const { buffer, contentType, filename } = await readBinarySource(source)
  const mimetype = guessMime(filename, contentType)
  const created = await payload.create({
    collection: 'media',
    data: {
      alt: fallbackAlt || filename,
      legacyImageUrl: dedupe,
    } as never,
    file: {
      data: buffer,
      name: filename,
      mimetype,
      size: buffer.byteLength,
    },
  })
  const id = created.id as number | string
  cache.set(dedupe, id)
  return id
}

export async function upsertBySlug(
  payload: PayloadClient,
  collection: string,
  slug: string,
  data: Record<string, unknown>,
) {
  const existing = (await payload.find({
    collection: collection as never,
    where: { slug: { equals: slug } } as never,
    limit: 1,
  })) as { docs: Array<{ id: number | string }> }

  if (existing.docs[0]) {
    await payload.update({
      collection: collection as never,
      id: existing.docs[0].id as never,
      data: data as never,
    })
    return existing.docs[0].id as number | string
  }

  const created = (await payload.create({
    collection: collection as never,
    data: data as never,
  })) as { id: number | string }
  return created.id as number | string
}

export function firstMatch(source: string, pattern: RegExp): string {
  const m = source.match(pattern)
  return m?.[1]?.trim() || ''
}

export function extractConstArrayLiteral(source: string, constName: string): string {
  const token = `const ${constName}`
  const startIdx = source.indexOf(token)
  if (startIdx === -1) throw new Error(`const ${constName} not found`)
  const eqIdx = source.indexOf('=', startIdx)
  const openIdx = source.indexOf('[', eqIdx)
  if (openIdx === -1) throw new Error(`array start not found for ${constName}`)

  let i = openIdx
  let depth = 0
  let inSingle = false
  let inDouble = false
  let inTemplate = false
  let escaped = false
  for (; i < source.length; i += 1) {
    const ch = source[i]
    if (escaped) {
      escaped = false
      continue
    }
    if (ch === '\\') {
      escaped = true
      continue
    }
    if (!inDouble && !inTemplate && ch === "'" && source[i - 1] !== '\\') {
      inSingle = !inSingle
      continue
    }
    if (!inSingle && !inTemplate && ch === '"' && source[i - 1] !== '\\') {
      inDouble = !inDouble
      continue
    }
    if (!inSingle && !inDouble && ch === '`' && source[i - 1] !== '\\') {
      inTemplate = !inTemplate
      continue
    }
    if (inSingle || inDouble || inTemplate) continue
    if (ch === '[') depth += 1
    if (ch === ']') {
      depth -= 1
      if (depth === 0) return source.slice(openIdx, i + 1)
    }
  }
  throw new Error(`unterminated array for ${constName}`)
}

export function evalJsArray<T>(arrayLiteral: string): T {
  return Function(`"use strict"; return (${arrayLiteral});`)() as T
}

export async function getPayloadClient() {
  loadDotEnv()
  const { default: config } = await import('@/payload.config')
  return getPayload({ config })
}
