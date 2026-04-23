/**
 * Ghost → Payload importer.
 *
 * Reads a Ghost JSON export, upserts blogTags / blogAuthors / blogPosts into
 * the local Payload instance, downloads every `__GHOST_URL__/content/images/…`
 * asset into the `media` collection and rewrites inline HTML to point at the
 * new Payload-hosted URLs. Idempotent via `legacyGhostId` on every collection.
 *
 * Usage:
 *   pnpm import:ghost -- --dump "C:/path/to/ghost.json"
 *   pnpm import:ghost -- --limit 3
 *   pnpm import:ghost -- --slug some-post-slug
 *   pnpm import:ghost -- --include-drafts
 *   pnpm import:ghost -- --dry-run
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@/payload.config'
import { getPayload } from 'payload'

// ---------------------------------------------------------------------------
// Types shaped after the fields we actually read from the dump.
// ---------------------------------------------------------------------------

type GhostUser = {
  id: string
  name: string
  slug: string
  email?: string | null
  profile_image?: string | null
  cover_image?: string | null
  bio?: string | null
  website?: string | null
  location?: string | null
  facebook?: string | null
  twitter?: string | null
  meta_title?: string | null
  meta_description?: string | null
  status?: string
  visibility?: string
}

type GhostTag = {
  id: string
  name: string
  slug: string
  description?: string | null
  feature_image?: string | null
  visibility?: string
  og_image?: string | null
  og_title?: string | null
  og_description?: string | null
  twitter_image?: string | null
  twitter_title?: string | null
  twitter_description?: string | null
  meta_title?: string | null
  meta_description?: string | null
  canonical_url?: string | null
  accent_color?: string | null
}

type GhostPost = {
  id: string
  uuid: string
  title: string
  slug: string
  html?: string | null
  plaintext?: string | null
  feature_image?: string | null
  type?: string
  status: string
  visibility?: string
  created_at?: string
  updated_at?: string
  published_at?: string | null
  custom_excerpt?: string | null
  codeinjection_head?: string | null
  codeinjection_foot?: string | null
  canonical_url?: string | null
}

type GhostPostMeta = {
  post_id: string
  og_image?: string | null
  og_title?: string | null
  og_description?: string | null
  twitter_image?: string | null
  twitter_title?: string | null
  twitter_description?: string | null
  meta_title?: string | null
  meta_description?: string | null
  feature_image_alt?: string | null
  feature_image_caption?: string | null
}

type GhostJoin = { post_id: string; author_id?: string; tag_id?: string; sort_order?: number }

type GhostDump = {
  db: Array<{
    data: {
      posts: GhostPost[]
      posts_authors: GhostJoin[]
      posts_tags: GhostJoin[]
      posts_meta?: GhostPostMeta[]
      tags: GhostTag[]
      users: GhostUser[]
    }
  }>
}

// ---------------------------------------------------------------------------
// CLI parsing
// ---------------------------------------------------------------------------

type Cli = {
  dumpPath: string
  limit: number | null
  slug: string | null
  includeDrafts: boolean
  dryRun: boolean
  skipImages: boolean
}

function parseCli(argv: string[]): Cli {
  const defaultDump = path.resolve(
    process.env.USERPROFILE || process.env.HOME || '',
    'Downloads',
    'info-services.ghost.2026-04-21-01-20-08.json',
  )

  const envDump = process.env.GHOST_DUMP_PATH
  let dumpPath = envDump && envDump.trim() ? envDump : defaultDump
  let limit: number | null = null
  let slug: string | null = null
  let includeDrafts = false
  let dryRun = false
  let skipImages = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dump' || arg === '-d') dumpPath = argv[++i]
    else if (arg.startsWith('--dump=')) dumpPath = arg.slice('--dump='.length)
    else if (arg === '--limit' || arg === '-n') limit = Number(argv[++i])
    else if (arg.startsWith('--limit=')) limit = Number(arg.slice('--limit='.length))
    else if (arg === '--slug' || arg === '-s') slug = argv[++i]
    else if (arg.startsWith('--slug=')) slug = arg.slice('--slug='.length)
    else if (arg === '--include-drafts') includeDrafts = true
    else if (arg === '--dry-run') dryRun = true
    else if (arg === '--skip-images') skipImages = true
  }

  return { dumpPath, limit, slug, includeDrafts, dryRun, skipImages }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const GHOST_CONTENT_URL =
  process.env.GHOST_CONTENT_URL || process.env.NEXT_PUBLIC_GHOST_URL || 'https://blogs.infoservices.com'
const GHOST_URL_PLACEHOLDER = '__GHOST_URL__'

/** Internal Ghost tags we never expose. Extend if the team wants to hide more. */
const TAG_SLUG_BLOCKLIST = new Set<string>([
  'detroit',
  'chennai',
])

const TAG_SLUG_BLOCK_PREFIXES = ['hash-']

const CONCURRENT_IMAGE_DOWNLOADS = 4

// ---------------------------------------------------------------------------
// Mime helpers
// ---------------------------------------------------------------------------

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
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
}

function guessMime(filename: string, headerContentType?: string | null): string {
  if (headerContentType && headerContentType !== 'application/octet-stream') {
    const trimmed = headerContentType.split(';')[0].trim()
    if (trimmed) return trimmed
  }
  const ext = path.extname(filename).toLowerCase()
  return EXT_TO_MIME[ext] || 'application/octet-stream'
}

function safeFilename(url: string): string {
  try {
    const u = new URL(url)
    const rawBase = path.basename(u.pathname) || 'asset'
    const cleanBase = rawBase.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 140)
    const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)
    const ext = path.extname(cleanBase)
    const stem = ext ? cleanBase.slice(0, -ext.length) : cleanBase
    return `${stem || 'asset'}-${hash}${ext}`
  } catch {
    return 'asset'
  }
}

/** Ghost content URLs come in many shapes. Only try to import real media. */
function looksLikeMediaUrl(resolvedUrl: string): boolean {
  try {
    const u = new URL(resolvedUrl)
    const p = u.pathname.toLowerCase()
    if (p.startsWith('/content/images/')) return true
    if (p.startsWith('/content/media/')) return true
    if (p.startsWith('/content/files/')) return true
    const ext = path.extname(p)
    return Boolean(ext) && ext.length <= 6 && /\.(jpe?g|png|gif|webp|svg|ico|bmp|pdf|mp4|webm|mp3)$/.test(ext)
  } catch {
    return false
  }
}

function resolveGhostUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  if (raw.startsWith(GHOST_URL_PLACEHOLDER)) {
    return GHOST_CONTENT_URL + raw.slice(GHOST_URL_PLACEHOLDER.length)
  }
  return raw
}

// ---------------------------------------------------------------------------
// Tiny semaphore for concurrent image downloads.
// ---------------------------------------------------------------------------

function createLimiter(n: number) {
  let active = 0
  const queue: Array<() => void> = []
  const next = () => {
    if (active >= n) return
    const fn = queue.shift()
    if (!fn) return
    active += 1
    fn()
  }
  return function run<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      queue.push(() => {
        task()
          .then(resolve, reject)
          .finally(() => {
            active -= 1
            next()
          })
      })
      next()
    })
  }
}

// ---------------------------------------------------------------------------
// Lexical builder — the content is wrapped in a single lexicalHtmlEmbed block so
// the existing renderer (LexicalContent → lexicalHtmlEmbed converter) picks it
// up unchanged.
// ---------------------------------------------------------------------------

function buildLexicalFromHtml(html: string, label = 'Ghost import') {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'block',
          format: '' as const,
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

// ---------------------------------------------------------------------------
// Image pipeline
// ---------------------------------------------------------------------------

type MediaCache = Map<string, number | string>

async function fetchBinary(url: string): Promise<{ buffer: Buffer; contentType: string | null }> {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'KinfoGhostImporter/1.0' },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
  const ab = await res.arrayBuffer()
  return { buffer: Buffer.from(ab), contentType: res.headers.get('content-type') }
}

type Payload = Awaited<ReturnType<typeof getPayload>>

async function ensureMediaForUrl(
  payload: Payload,
  rawUrl: string | null | undefined,
  fallbackAlt: string,
  cache: MediaCache,
  stats: { downloaded: number; reused: number; failed: number },
  opts: { dryRun: boolean; skipImages: boolean },
): Promise<number | string | null> {
  const resolved = resolveGhostUrl(rawUrl)
  if (!resolved) return null
  if (cache.has(resolved)) {
    stats.reused += 1
    return cache.get(resolved)!
  }
  if (opts.skipImages || opts.dryRun) {
    return null
  }

  try {
    const existing = await payload.find({
      collection: 'media',
      where: { legacyImageUrl: { equals: resolved } } as never,
      limit: 1,
    })
    if (existing.docs[0]) {
      const id = existing.docs[0].id as number | string
      cache.set(resolved, id)
      stats.reused += 1
      return id
    }
  } catch {
    /** `legacyImageUrl` is not on Media yet — continue and rely on filename dedupe. */
  }

  if (!looksLikeMediaUrl(resolved)) {
    cache.set(resolved, '')
    return null
  }

  try {
    const { buffer, contentType } = await fetchBinary(resolved)
    const name = safeFilename(resolved)
    const mimetype = guessMime(name, contentType)
    const doc = await payload.create({
      collection: 'media',
      data: { alt: fallbackAlt || name, legacyImageUrl: resolved } as never,
      file: {
        data: buffer,
        mimetype,
        name,
        size: buffer.byteLength,
      },
    })
    const id = doc.id as number | string
    cache.set(resolved, id)
    stats.downloaded += 1
    return id
  } catch (error) {
    stats.failed += 1
    console.warn(`[images] skipped ${resolved}: ${(error as Error).message}`)
    cache.set(resolved, '') // cache the miss so we don't retry each time
    return null
  }
}

async function getMediaUrlById(
  payload: Payload,
  id: number | string,
  lookup: Map<number | string, string>,
): Promise<string | null> {
  if (lookup.has(id)) return lookup.get(id) || null
  try {
    const doc = (await payload.findByID({ collection: 'media', id: id as never })) as {
      url?: string | null
      filename?: string | null
    }
    const url = doc.url || (doc.filename ? `/media/${doc.filename}` : null)
    if (url) lookup.set(id, url)
    return url
  } catch {
    return null
  }
}

type PostLookup = {
  /** Pathname → new `/blogs/<slug>` URL. Built before any post is imported. */
  pathToSlug: Map<string, string>
  /** Tag slug set — used to rewrite `/tag/<slug>/` to `/blogs/tag/<slug>`. */
  tagSlugs: Set<string>
  /** Author slug set — used to rewrite `/author/<slug>/` to `/blogs/author/<slug>`. */
  authorSlugs: Set<string>
}

function buildPostLookup(data: GhostDump['db'][0]['data']): PostLookup {
  const pathToSlug = new Map<string, string>()
  for (const post of data.posts) {
    if (!post.slug) continue
    const canonical = resolveGhostUrl(post.canonical_url)
    if (canonical) {
      try {
        const p = new URL(canonical).pathname.replace(/\/+$/, '')
        if (p) {
          pathToSlug.set(p, `/blogs/${post.slug}`)
          pathToSlug.set(`${p}/`, `/blogs/${post.slug}`)
        }
      } catch {
        /** ignore */
      }
    }
    pathToSlug.set(`/${post.slug}`, `/blogs/${post.slug}`)
    pathToSlug.set(`/${post.slug}/`, `/blogs/${post.slug}`)
  }
  const tagSlugs = new Set(data.tags.map((t) => t.slug).filter(Boolean))
  const authorSlugs = new Set(data.users.map((u) => u.slug).filter(Boolean))
  return { pathToSlug, tagSlugs, authorSlugs }
}

/** Map a `__GHOST_URL__/<path>` reference to an internal route if we can. */
function mapGhostUrlToInternal(ghostUrl: string, lookup: PostLookup): string | null {
  const resolved = resolveGhostUrl(ghostUrl)
  if (!resolved) return null
  let pathname: string
  try {
    pathname = new URL(resolved).pathname
  } catch {
    return null
  }

  const tagMatch = /^\/tag\/([^/]+)\/?$/.exec(pathname)
  if (tagMatch && lookup.tagSlugs.has(tagMatch[1])) {
    return `/blogs/tag/${tagMatch[1]}`
  }

  const authorMatch = /^\/author\/([^/]+)\/?$/.exec(pathname)
  if (authorMatch && lookup.authorSlugs.has(authorMatch[1])) {
    return `/blogs/author/${authorMatch[1]}`
  }

  const trimmed = pathname.replace(/\/+$/, '')
  if (lookup.pathToSlug.has(pathname)) return lookup.pathToSlug.get(pathname)!
  if (lookup.pathToSlug.has(trimmed)) return lookup.pathToSlug.get(trimmed)!

  return null
}

/**
 * Walk through every `__GHOST_URL__/…` reference in the post HTML. For image
 * URLs we download the asset into Payload media; for tag/author/cross-post
 * links we rewrite to the new `/blogs/…` routes. Anything we can't classify
 * falls back to the live Ghost URL so the content keeps rendering.
 */
async function rewriteHtmlImages(
  payload: Payload,
  html: string,
  postTitle: string,
  cache: MediaCache,
  urlLookup: Map<number | string, string>,
  limiter: ReturnType<typeof createLimiter>,
  stats: { downloaded: number; reused: number; failed: number },
  opts: { dryRun: boolean; skipImages: boolean },
  lookup: PostLookup,
): Promise<string> {
  /** Matches __GHOST_URL__ followed by any non-quote/space/close-tag chars. */
  const re = /__GHOST_URL__[^\s"')<>]+/g
  const uniqueUrls = new Set<string>()
  let match: RegExpExecArray | null
  while ((match = re.exec(html))) uniqueUrls.add(match[0])

  const mapping = new Map<string, string>()
  await Promise.all(
    Array.from(uniqueUrls).map((ghostUrl) =>
      limiter(async () => {
        const resolved = resolveGhostUrl(ghostUrl)
        if (!resolved) return

        if (looksLikeMediaUrl(resolved)) {
          const id = await ensureMediaForUrl(payload, ghostUrl, postTitle, cache, stats, opts)
          if (id && id !== '') {
            const url = await getMediaUrlById(payload, id, urlLookup)
            if (url) {
              mapping.set(ghostUrl, url)
              return
            }
          }
          mapping.set(ghostUrl, resolved)
          return
        }

        const internal = mapGhostUrlToInternal(ghostUrl, lookup)
        mapping.set(ghostUrl, internal || resolved)
      }),
    ),
  )

  return html.replace(re, (raw) => mapping.get(raw) || resolveGhostUrl(raw) || raw)
}

// ---------------------------------------------------------------------------
// Reading time
// ---------------------------------------------------------------------------

function computeReadingTime(plaintext: string | null | undefined): number {
  const words = (plaintext || '').trim().split(/\s+/).filter(Boolean).length
  if (!words) return 1
  return Math.max(1, Math.round(words / 200))
}

// ---------------------------------------------------------------------------
// Upserts
// ---------------------------------------------------------------------------

async function upsertByLegacyId<T extends Record<string, unknown>>(
  payload: Payload,
  collection: 'blogTags' | 'blogAuthors' | 'blogPosts',
  legacyGhostId: string,
  data: T,
  opts: { dryRun: boolean },
): Promise<number | string | null> {
  if (opts.dryRun) return null
  const existing = await payload.find({
    collection,
    where: { legacyGhostId: { equals: legacyGhostId } },
    limit: 1,
  })
  if (existing.docs[0]) {
    const id = existing.docs[0].id as number | string
    await payload.update({ collection, id: id as never, data: data as never })
    return id
  }
  const created = await payload.create({ collection, data: { ...data, legacyGhostId } as never })
  return created.id as number | string
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function run() {
  const cli = parseCli(process.argv.slice(2))

  const dumpPath = path.isAbsolute(cli.dumpPath) ? cli.dumpPath : path.resolve(process.cwd(), cli.dumpPath)
  if (!fs.existsSync(dumpPath)) {
    console.error(`[ghost-import] dump file not found: ${dumpPath}`)
    console.error(`  Set GHOST_DUMP_PATH or pass --dump <path>.`)
    process.exit(1)
  }

  console.log(`[ghost-import] reading ${dumpPath}`)
  const raw = fs.readFileSync(dumpPath, 'utf8')
  const parsed = JSON.parse(raw) as GhostDump
  const data = parsed.db[0]?.data
  if (!data) {
    console.error('[ghost-import] unexpected dump shape — missing db[0].data')
    process.exit(1)
  }

  const payload = await getPayload({ config })

  const cache: MediaCache = new Map()
  const urlLookup = new Map<number | string, string>()
  const imageStats = { downloaded: 0, reused: 0, failed: 0 }
  const limiter = createLimiter(CONCURRENT_IMAGE_DOWNLOADS)
  const postLookup = buildPostLookup(data)

  // ---- Tags ------------------------------------------------------------
  const tagIdMap = new Map<string, number | string>()
  let tagsUpserted = 0
  let tagsSkipped = 0
  for (const tag of data.tags) {
    const slug = tag.slug
    if (!slug) continue
    if (TAG_SLUG_BLOCKLIST.has(slug)) {
      tagsSkipped += 1
      continue
    }
    if (TAG_SLUG_BLOCK_PREFIXES.some((p) => slug.startsWith(p))) {
      tagsSkipped += 1
      continue
    }

    const featureImageId = await ensureMediaForUrl(
      payload,
      tag.feature_image,
      tag.name || slug,
      cache,
      imageStats,
      cli,
    )
    const ogImageId = await ensureMediaForUrl(payload, tag.og_image, tag.name || slug, cache, imageStats, cli)
    const twitterImageId = await ensureMediaForUrl(
      payload,
      tag.twitter_image,
      tag.name || slug,
      cache,
      imageStats,
      cli,
    )

    const payloadData = {
      name: tag.name,
      slug,
      description: tag.description || undefined,
      featureImage: featureImageId || undefined,
      visibility: tag.visibility === 'internal' ? 'internal' : 'public',
      accentColor: tag.accent_color || undefined,
      seo: {
        metaTitle: tag.meta_title || undefined,
        metaDescription: tag.meta_description || undefined,
        canonicalUrl: resolveGhostUrl(tag.canonical_url) || undefined,
        ogTitle: tag.og_title || undefined,
        ogDescription: tag.og_description || undefined,
        ogImage: ogImageId || undefined,
        twitterTitle: tag.twitter_title || undefined,
        twitterDescription: tag.twitter_description || undefined,
        twitterImage: twitterImageId || undefined,
      },
    }

    const id = await upsertByLegacyId(payload, 'blogTags', tag.id, payloadData, cli)
    if (id != null) tagIdMap.set(tag.id, id)
    tagsUpserted += 1
  }
  console.log(`[ghost-import] tags: ${tagsUpserted} upserted, ${tagsSkipped} skipped`)

  // ---- Authors ---------------------------------------------------------
  const authorIdMap = new Map<string, number | string>()
  let authorsUpserted = 0
  for (const user of data.users) {
    if (!user.slug) continue
    if (user.status && user.status !== 'active') {
      // Non-active Ghost users still get imported so historic posts list the
      // original author. Keep a note in the bio if we ever need to filter.
    }

    const profileImageId = await ensureMediaForUrl(payload, user.profile_image, user.name, cache, imageStats, cli)
    const coverImageId = await ensureMediaForUrl(payload, user.cover_image, user.name, cache, imageStats, cli)

    const payloadData = {
      name: user.name,
      slug: user.slug,
      email: user.email || undefined,
      bio: user.bio || undefined,
      profileImage: profileImageId || undefined,
      coverImage: coverImageId || undefined,
      website: user.website || undefined,
      twitter: user.twitter || undefined,
      facebook: user.facebook || undefined,
      location: user.location || undefined,
      metaTitle: user.meta_title || undefined,
      metaDescription: user.meta_description || undefined,
    }

    const id = await upsertByLegacyId(payload, 'blogAuthors', user.id, payloadData, cli)
    if (id != null) authorIdMap.set(user.id, id)
    authorsUpserted += 1
  }
  console.log(`[ghost-import] authors: ${authorsUpserted} upserted`)

  // ---- Posts -----------------------------------------------------------
  const metaByPost = new Map<string, GhostPostMeta>()
  for (const m of data.posts_meta || []) metaByPost.set(m.post_id, m)

  const authorsByPost = new Map<string, string[]>()
  for (const row of data.posts_authors || []) {
    if (!row.author_id) continue
    const list = authorsByPost.get(row.post_id) || []
    list[row.sort_order ?? list.length] = row.author_id
    authorsByPost.set(row.post_id, list)
  }

  const tagsByPost = new Map<string, string[]>()
  for (const row of data.posts_tags || []) {
    if (!row.tag_id) continue
    const list = tagsByPost.get(row.post_id) || []
    list[row.sort_order ?? list.length] = row.tag_id
    tagsByPost.set(row.post_id, list)
  }

  let posts = data.posts.filter((p) => p.type !== 'page' && p.status !== 'scheduled')
  if (!cli.includeDrafts) posts = posts.filter((p) => p.status === 'published')
  if (cli.slug) posts = posts.filter((p) => p.slug === cli.slug)
  posts.sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''))
  if (cli.limit && cli.limit > 0) posts = posts.slice(0, cli.limit)

  let postsUpserted = 0
  const redirectEntries: Array<{ source: string; destination: string; legacyCanonicalPath?: string }> = []
  for (const post of posts) {
    const meta = metaByPost.get(post.id)

    const featureImageId = await ensureMediaForUrl(
      payload,
      post.feature_image,
      meta?.feature_image_alt || post.title,
      cache,
      imageStats,
      cli,
    )
    const ogImageId = await ensureMediaForUrl(payload, meta?.og_image, post.title, cache, imageStats, cli)
    const twitterImageId = await ensureMediaForUrl(payload, meta?.twitter_image, post.title, cache, imageStats, cli)

    const rewrittenHtml = await rewriteHtmlImages(
      payload,
      post.html || '',
      post.title,
      cache,
      urlLookup,
      limiter,
      imageStats,
      cli,
      postLookup,
    )

    const tagIds = (tagsByPost.get(post.id) || [])
      .map((gid) => tagIdMap.get(gid))
      .filter((id): id is number | string => id != null)

    const authorIds = (authorsByPost.get(post.id) || [])
      .map((gid) => authorIdMap.get(gid))
      .filter((id): id is number | string => id != null)

    // Build the category back-compat string from the first surfaced tag.
    const primaryTagGhostId = (tagsByPost.get(post.id) || []).find((gid) => tagIdMap.has(gid))
    const primaryTagName = primaryTagGhostId
      ? data.tags.find((t) => t.id === primaryTagGhostId)?.name
      : undefined

    // Preserve the original Ghost canonical path for redirect generation.
    let legacyCanonicalPath: string | undefined
    const canonical = resolveGhostUrl(post.canonical_url)
    if (canonical) {
      try {
        legacyCanonicalPath = new URL(canonical).pathname
      } catch {
        /** ignore */
      }
    }

    const payloadData = {
      title: post.title,
      slug: post.slug,
      status: post.status === 'published' ? 'published' : 'draft',
      category: primaryTagName || undefined,
      excerpt: post.custom_excerpt || undefined,
      featureImage: featureImageId || undefined,
      heroImage: featureImageId || undefined,
      legacyImageUrl: resolveGhostUrl(post.feature_image) || undefined,
      publishedAt: post.published_at || undefined,
      readingTime: computeReadingTime(post.plaintext),
      authors: authorIds.length ? authorIds : undefined,
      author: authorIds.length
        ? data.users.find((u) => u.id === authorsByPost.get(post.id)?.[0])?.name
        : undefined,
      tags: tagIds.length ? tagIds : undefined,
      content: buildLexicalFromHtml(rewrittenHtml, `Ghost import — ${post.slug}`),
      seo: {
        metaTitle: meta?.meta_title || undefined,
        metaDescription: meta?.meta_description || post.custom_excerpt || undefined,
        canonicalUrl: resolveGhostUrl(post.canonical_url) || undefined,
        featureImageAlt: meta?.feature_image_alt || undefined,
        featureImageCaption: meta?.feature_image_caption || undefined,
        ogTitle: meta?.og_title || undefined,
        ogDescription: meta?.og_description || undefined,
        ogImage: ogImageId || undefined,
        twitterTitle: meta?.twitter_title || undefined,
        twitterDescription: meta?.twitter_description || undefined,
        twitterImage: twitterImageId || undefined,
        title: meta?.meta_title || undefined,
        description: meta?.meta_description || undefined,
      },
      codeInjectionHead: post.codeinjection_head || undefined,
      codeInjectionFoot: post.codeinjection_foot || undefined,
      legacyCanonicalPath,
    }

    await upsertByLegacyId(payload, 'blogPosts', post.id, payloadData, cli)
    postsUpserted += 1

    if (legacyCanonicalPath && legacyCanonicalPath !== `/blogs/${post.slug}`) {
      const trimmed = legacyCanonicalPath.replace(/\/+$/, '')
      redirectEntries.push({
        source: trimmed || '/',
        destination: `/blogs/${post.slug}`,
        legacyCanonicalPath,
      })
      if (trimmed && !trimmed.endsWith('/')) {
        redirectEntries.push({
          source: `${trimmed}/`,
          destination: `/blogs/${post.slug}`,
          legacyCanonicalPath,
        })
      }
    }

    if (postsUpserted % 10 === 0) {
      console.log(`[ghost-import] posts: ${postsUpserted}/${posts.length}`)
    }
  }

  if (!cli.dryRun) {
    const outPath = path.resolve(process.cwd(), 'src/seed/generated/ghost-redirects.json')
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, JSON.stringify(redirectEntries, null, 2), 'utf8')
    console.log(`[ghost-import] wrote ${redirectEntries.length} redirects to ${outPath}`)
  }

  console.log('--------------------------------------------------')
  console.log(`[ghost-import] SUMMARY`)
  console.log(`  dump            : ${dumpPath}`)
  console.log(`  mode            : ${cli.dryRun ? 'DRY RUN' : 'WRITE'}`)
  console.log(`  tags upserted   : ${tagsUpserted} (skipped ${tagsSkipped})`)
  console.log(`  authors upserted: ${authorsUpserted}`)
  console.log(`  posts upserted  : ${postsUpserted} (of ${posts.length} candidate)`)
  console.log(`  images imported : ${imageStats.downloaded}`)
  console.log(`  images reused   : ${imageStats.reused}`)
  console.log(`  images failed   : ${imageStats.failed}`)
}

// tsx will evaluate this file directly; we always run.
const thisFile = fileURLToPath(import.meta.url)
if (path.resolve(process.argv[1] || '') === thisFile || process.argv[1]?.endsWith('importGhostDump.ts')) {
  run().catch((error) => {
    console.error('[ghost-import] FAILED:', error)
    process.exit(1)
  })
}
