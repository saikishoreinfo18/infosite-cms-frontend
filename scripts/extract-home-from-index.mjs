/**
 * One-time / dev: reads ../../index.php (repo root), extracts main HTML before footer,
 * rewrites asset paths for Next public/legacy. Strips closing PHP include line.
 *
 * Run: node scripts/extract-home-from-index.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const siteRoot = path.join(__dirname, '..')
const indexPath = path.join(siteRoot, '..', 'index.php')
const outPath = path.join(siteRoot, 'src', 'seed', 'snippets', 'home-from-index.html')

let s = fs.readFileSync(indexPath, 'utf8')
const start = s.indexOf('<!-- HERO BANNER')
const endMarker = "<?php include 'includes/footer.php'; ?>"
const end = s.indexOf(endMarker)
if (start === -1 || end === -1) {
  console.error('Could not find HERO or footer marker in index.php')
  process.exit(1)
}

let html = s.slice(start, end).trim()
html = html.replace(/src="images\//g, 'src="/legacy/images/')
html = html.replace(/src='images\//g, "src='/legacy/images/")
html = html.replace(/url\('images\//g, "url('/legacy/images/")
html = html.replace(/url\("images\//g, 'url("/legacy/images/')
html = html.replace(/url\(images\//g, 'url(/legacy/images/')
html = html.replace(/href="index\.php/g, 'href="/')
html = html.replace(/href="([a-z0-9-]+)\.php/gi, (_, name) => {
  const map = {
    blogs: '/blogs',
    'blog-detail': '/blogs',
    services: '/services',
    'service-detail': '/services',
    'who-we-are': '/who-we-are',
    careers: '/careers',
    'case-studies': '/case-studies',
    'case-study-detail': '/case-studies',
    whitepapers: '/whitepapers',
    'whitepaper-detail': '/whitepapers',
    databricks: '/databricks',
    'ip-clair-ai': '/ip-clair-ai',
    'ip-accelerators': '/ip-accelerators',
  }
  const dest = map[name] || '/' + name
  return `href="${dest}"`
})

/** Inline scripts → maintain under public/legacy/js (e.g. home-unique-ip.js); keep admin HTML clean */
html = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').trim()

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, html, 'utf8')
console.log('wrote', outPath, 'bytes', Buffer.byteLength(html, 'utf8'))
console.log('note: page behavior lives in public/legacy/js/home-unique-ip.js (loaded on / only)')
