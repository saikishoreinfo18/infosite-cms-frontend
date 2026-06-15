#!/usr/bin/env node
/**
 * One-shot migration: import 7 Ghost blog posts missing from Payload.
 * Run on EC2:  node /tmp/migrate-missing-posts.mjs
 *
 * No Payload auth needed — inserts directly via psql + aws s3 cp.
 */
import { execSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, basename } from 'node:path'
import { createRequire } from 'node:module'

// ── Config ────────────────────────────────────────────────────────────────────
const APP_DIR = '/var/www/infoservices'
const GHOST_KEY = '462a292c6ff5bfa84fc0beab2d'
const GHOST_BASE = 'https://blogs.infoservices.com/ghost/api/content/posts'

// Read .env
const envRaw = readFileSync(`${APP_DIR}/.env`, 'utf8')
function envVar(key) {
  const match = envRaw.match(new RegExp(`^${key}=(.+)$`, 'm'))
  if (!match) throw new Error(`Missing env var: ${key}`)
  return match[1].replace(/^["']|["']$/g, '').trim()
}
const S3_BUCKET = envVar('S3_BUCKET')
const S3_REGION = envVar('S3_REGION')
const RAW_DB_URL = envVar('DATABASE_URL')
// Strip query string (Neon adds ?uselibpqcompat=true which psql rejects)
const DB_URL = (() => { const u = new URL(RAW_DB_URL); u.search = ''; return u.toString() })()

console.log(`S3_BUCKET=${S3_BUCKET}  S3_REGION=${S3_REGION}`)
console.log(`DB_URL=${DB_URL.slice(0, 40)}...`)

const TMPDIR = mkdtempSync(join(tmpdir(), 'ghost-migrate-'))
process.on('exit', () => rmSync(TMPDIR, { recursive: true, force: true }))

// ── Tag / Author IDs (confirmed from live Payload API) ────────────────────────
const TAG = { azure: 7, databricks: 5, 'artificial-intelligence': 22, aws: 9, 'generative-ai': 18 }
const AUTHOR = { 'infoservices-team': 18, 'tirupathi-bhushan': 26 }

// ── Posts to migrate ──────────────────────────────────────────────────────────
const POSTS = [
  { slug: 'databricks-adoption-azure-reduce-migration-downtime', tags: [TAG.azure, TAG.databricks], author: AUTHOR['infoservices-team'] },
  { slug: 'rag-mistakes-and-solutions',                          tags: [TAG['artificial-intelligence']], author: AUTHOR['tirupathi-bhushan'] },
  { slug: 'data-platform-modernization-risks',                   tags: [TAG.databricks], author: AUTHOR['infoservices-team'] },
  { slug: 'azure-migration-guide-enterprise-strategy',           tags: [TAG.azure], author: AUTHOR['infoservices-team'] },
  { slug: 'how-to-build-an-aws-bedrock-chatbot-guide-2026',      tags: [TAG.aws, TAG['artificial-intelligence']], author: AUTHOR['infoservices-team'] },
  { slug: 'lakehouse-migration-with-databricks',                 tags: [TAG.databricks], author: AUTHOR['infoservices-team'] },
  { slug: 'aws-ai-implementation-playbook-2026-2027',            tags: [TAG.aws, TAG['artificial-intelligence'], TAG['generative-ai']], author: AUTHOR['infoservices-team'] },
]

// ── Helpers ───────────────────────────────────────────────────────────────────
function psql(sql) {
  const result = spawnSync('psql', [DB_URL, '-tA', '-c', sql], {
    env: { ...process.env, PGSSLMODE: 'require' },
    encoding: 'utf8',
  })
  if (result.status !== 0) throw new Error(`psql failed: ${result.stderr}`)
  return result.stdout.trim()
}

function psqlVoid(sql) {
  const result = spawnSync('psql', [DB_URL, '-c', sql], {
    env: { ...process.env, PGSSLMODE: 'require' },
    encoding: 'utf8',
  })
  if (result.status !== 0) console.warn(`  psql warning: ${result.stderr.slice(0, 200)}`)
}

async function fetchGhost(slug) {
  const url = `${GHOST_BASE}/?key=${GHOST_KEY}&filter=slug:${slug}&limit=1` +
    `&fields=title,slug,html,feature_image,excerpt,published_at,meta_title,meta_description,custom_excerpt,reading_time` +
    `&include=tags,authors`
  const r = await fetch(url)
  const d = await r.json()
  return d.posts[0]
}

async function downloadImage(ghostUrl) {
  const filename = basename(ghostUrl).split('?')[0]
  const localPath = join(TMPDIR, filename)
  const r = await fetch(ghostUrl)
  if (!r.ok) throw new Error(`Failed to download ${ghostUrl}: ${r.status}`)
  const buf = await r.arrayBuffer()
  writeFileSync(localPath, Buffer.from(buf))
  return { localPath, filename, filesize: buf.byteLength }
}

function uploadToS3(localPath, filename) {
  const s3Key = `media/${filename}`
  const s3Uri = `s3://${S3_BUCKET}/${s3Key}`
  const ext = filename.split('.').pop().toLowerCase()
  const mime = ext === 'png' ? 'image/png' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png'
  const s3Url = `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${s3Key}`

  console.log(`  Uploading ${filename} → ${s3Uri}`)
  const result = spawnSync('aws', [
    's3', 'cp', localPath, s3Uri,
    '--content-type', mime,
    '--region', S3_REGION,
    '--quiet',
  ], { encoding: 'utf8' })

  if (result.status !== 0) throw new Error(`S3 upload failed: ${result.stderr}`)
  return { s3Url, mime }
}

function insertMedia(alt, ghostUrl, s3Url, filename, mime, filesize) {
  // Check if already exists by filename
  const existing = psql(`SELECT id FROM media WHERE filename=${sqlStr(filename)} LIMIT 1`)
  if (existing) {
    console.log(`  Media already exists: ${filename} (id=${existing})`)
    return parseInt(existing)
  }
  const id = psql(`
    INSERT INTO media (alt, legacy_image_url, prefix, url, filename, mime_type, filesize, focal_x, focal_y)
    VALUES (${sqlStr(alt)}, ${sqlStr(ghostUrl)}, 'media', ${sqlStr(s3Url)}, ${sqlStr(filename)}, ${sqlStr(mime)}, ${filesize}, 50, 50)
    RETURNING id
  `)
  console.log(`  Media inserted: ${filename} (id=${id})`)
  return parseInt(id)
}

function buildLexical(html) {
  const id = Math.random().toString(36).substring(2, 18)
  return JSON.stringify({
    root: {
      type: 'root', format: '', indent: 0, version: 1, direction: null,
      children: [{
        type: 'block', format: '', indent: 0, version: 2,
        fields: { id, blockType: 'lexicalHtmlEmbed', html, label: '' },
      }],
    },
  })
}

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL'
  return `'${String(val).replace(/'/g, "''")}'`
}

function insertPost(slug, title, excerpt, publishedAt, readingTime, mediaId, contentJson, metaTitle, metaDesc, category, authorId, tagIds) {
  // Check if already exists
  const existing = psql(`SELECT id FROM blog_posts WHERE slug=${sqlStr(slug)} LIMIT 1`)
  if (existing) {
    console.log(`  SKIP (already exists): ${slug}`)
    return null
  }

  const id = psql(`
    INSERT INTO blog_posts (
      title, slug, status, category, excerpt,
      feature_image_id, published_at, reading_time, content,
      seo_meta_title, seo_meta_description,
      updated_at, created_at
    ) VALUES (
      ${sqlStr(title)},
      ${sqlStr(slug)},
      'published',
      ${sqlStr(category)},
      ${sqlStr(excerpt)},
      ${mediaId || 'NULL'},
      ${sqlStr(publishedAt)},
      ${readingTime},
      ${sqlStr(contentJson)},
      ${sqlStr(metaTitle)},
      ${sqlStr(metaDesc)},
      ${sqlStr(publishedAt)},
      ${sqlStr(publishedAt)}
    )
    RETURNING id
  `)
  const postId = parseInt(id)
  console.log(`  Post inserted: ${slug} (id=${postId})`)

  // Author relationship
  psqlVoid(`
    INSERT INTO blog_posts_rels ("order", parent_id, path, blog_authors_id)
    VALUES (1, ${postId}, 'authors', ${authorId})
    ON CONFLICT DO NOTHING
  `)

  // Tag relationships
  tagIds.forEach((tagId, i) => {
    psqlVoid(`
      INSERT INTO blog_posts_rels ("order", parent_id, path, blog_tags_id)
      VALUES (${i + 1}, ${postId}, 'tags', ${tagId})
      ON CONFLICT DO NOTHING
    `)
  })

  return postId
}

// ── Main ──────────────────────────────────────────────────────────────────────
for (const post of POSTS) {
  console.log(`\n=== ${post.slug} ===`)

  try {
    // 1. Fetch Ghost post
    const ghost = await fetchGhost(post.slug)
    if (!ghost) { console.error('  NOT FOUND in Ghost, skipping'); continue }

    const title = ghost.title
    const excerpt = ghost.custom_excerpt || ghost.excerpt || ''
    const publishedAt = ghost.published_at
    const readingTime = ghost.reading_time || 5
    const metaTitle = ghost.meta_title || title
    const metaDesc = ghost.meta_description || ''
    const html = ghost.html || ''
    const primaryTag = ghost.tags?.[0]?.name || ''

    console.log(`  title: ${title}`)
    console.log(`  published: ${publishedAt}`)
    console.log(`  html length: ${html.length}`)

    // 2. Upload feature image
    let mediaId = null
    if (ghost.feature_image) {
      const { localPath, filename, filesize } = await downloadImage(ghost.feature_image)
      const { s3Url, mime } = uploadToS3(localPath, filename)
      mediaId = insertMedia(title, ghost.feature_image, s3Url, filename, mime, filesize)
    }

    // 3. Build content JSON
    const contentJson = buildLexical(html)

    // 4. Insert post + relationships
    insertPost(
      post.slug, title, excerpt, publishedAt, readingTime,
      mediaId, contentJson, metaTitle, metaDesc, primaryTag,
      post.author, post.tags
    )
  } catch (err) {
    console.error(`  ERROR: ${err.message}`)
  }
}

console.log('\n=== Migration complete ===')
