#!/usr/bin/env node
/**
 * Lists image-like files under public/ and checks references in:
 * - src/** (non-binary)
 * - public/** *.css, *.js, *.mjs, *.html, *.txt, *.json, *.map (text-ish)
 * - src/seed/**
 * - optional: sqlite dump (payload.db) when --db path or PAYLOAD_AUDIT_DB is set
 *
 * Usage:
 *   node scripts/public-asset-audit.mjs
 *   node scripts/public-asset-audit.mjs --db ./payload.db
 *   node scripts/public-asset-audit.mjs --format md --out ./asset-audit-report.md
 */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico'])
const TEXT_EXT = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.jsx',
  '.css',
  '.scss',
  '.html',
  '.htm',
  '.json',
  '.md',
  '.txt',
  '.sql',
  '.xml',
])

function parseArgs() {
  const args = process.argv.slice(2)
  let dbPath = process.env.PAYLOAD_AUDIT_DB || ''
  let format = 'md'
  let outPath = ''
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--db' && args[i + 1]) {
      dbPath = path.resolve(ROOT, args[++i])
    } else if (args[i] === '--format' && args[i + 1]) {
      format = args[++i]
    } else if (args[i] === '--out' && args[i + 1]) {
      outPath = path.resolve(ROOT, args[++i])
    }
  }
  if (!dbPath) {
    const candidate = path.join(ROOT, 'payload.db')
    if (fs.existsSync(candidate)) dbPath = candidate
  }
  return { dbPath: dbPath && fs.existsSync(dbPath) ? dbPath : '', format, outPath }
}

function walkFiles(dir, filterFn) {
  const out = []
  if (!fs.existsSync(dir)) return out
  const stack = [dir]
  while (stack.length) {
    const d = stack.pop()
    let entries
    try {
      entries = fs.readdirSync(d, { withFileTypes: true })
    } catch {
      continue
    }
    for (const e of entries) {
      const full = path.join(d, e.name)
      if (e.isDirectory()) {
        if (e.name === 'node_modules' || e.name === '.next' || e.name === 'out') continue
        stack.push(full)
      } else if (filterFn(full)) {
        out.push(full)
      }
    }
  }
  return out
}

function collectHaystack() {
  const parts = []
  const srcDir = path.join(ROOT, 'src')
  const seedDir = path.join(ROOT, 'src', 'seed')
  const publicDir = path.join(ROOT, 'public')

  for (const f of walkFiles(srcDir, (p) => TEXT_EXT.has(path.extname(p).toLowerCase()))) {
    try {
      parts.push(fs.readFileSync(f, 'utf8'))
    } catch {}
  }
  for (const f of walkFiles(seedDir, () => true)) {
    try {
      parts.push(fs.readFileSync(f, 'utf8'))
    } catch {}
  }
  for (const f of walkFiles(publicDir, (p) => {
    const ext = path.extname(p).toLowerCase()
    return TEXT_EXT.has(ext) || ext === '.map'
  })) {
    try {
      parts.push(fs.readFileSync(f, 'utf8'))
    } catch {}
  }
  return parts.join('\n')
}

function trySqliteDump(dbPath) {
  try {
    const out = execSync(`sqlite3 "${dbPath}" .dump`, {
      encoding: 'utf8',
      maxBuffer: 512 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    return out
  } catch {
    return ''
  }
}

function main() {
  const { dbPath, format, outPath } = parseArgs()
  const publicDir = path.join(ROOT, 'public')

  const imageFiles = walkFiles(publicDir, (p) => IMAGE_EXT.has(path.extname(p).toLowerCase())).sort()

  let haystack = collectHaystack()
  let dbNote = ''
  if (dbPath) {
    const dump = trySqliteDump(dbPath)
    if (dump) {
      haystack += `\n${dump}`
      dbNote = `SQLite dump included: ${path.relative(ROOT, dbPath)}`
    } else {
      dbNote = `SQLite dump skipped (sqlite3 CLI failed or missing): ${path.relative(ROOT, dbPath)}`
    }
  } else {
    dbNote = 'No payload.db found (use --db path). References only from source + public text + seed.'
  }

  const rows = []
  for (const abs of imageFiles) {
    const rel = path.relative(ROOT, abs).replace(/\\/g, '/')
    const webPath = `/${rel.replace(/^public\//, '')}`.replace(/\/+/g, '/')
    const base = path.basename(abs)

    const relPub = rel.replace(/^public\//, '')
    /** Encode each path segment (matches HTML img src with spaces/symbols). */
    function segmentEncodedPath(p) {
      return (
        '/' +
        p
          .split('/')
          .filter(Boolean)
          .map((seg) => {
            try {
              return encodeURIComponent(decodeURIComponent(seg))
            } catch {
              return encodeURIComponent(seg)
            }
          })
          .join('/')
      )
    }
    const needles = [base, webPath, relPub, encodeURI(webPath)]
    // CMS/HTML often uses encodeURIComponent per segment (e.g. Media%20%26%20Entertainment.png)
    try {
      needles.push(encodeURIComponent(base))
    } catch {
      /* ignore */
    }
    const segEnc = segmentEncodedPath(webPath)
    if (segEnc !== webPath) needles.push(segEnc)

    let referenced = false
    const hits = []
    for (const n of needles) {
      if (!n || n.length < 3) continue
      if (haystack.includes(n)) {
        referenced = true
        hits.push(n)
        break
      }
    }
    rows.push({ rel: rel.replace(/^public\//, 'public/'), webPath, base, referenced, hint: hits[0] || '' })
  }

  const orphans = rows.filter((r) => !r.referenced)
  const ok = rows.filter((r) => r.referenced)

  let report = ''
  if (format === 'csv') {
    report = ['path,webPath,referenced,hint', ...rows.map((r) => `${r.rel},${r.webPath},${r.referenced},${r.hint}`)].join('\n')
  } else {
    report = [
      '# Public asset audit',
      '',
      `- Root: \`${ROOT}\``,
      `- Images scanned: **${rows.length}**`,
      `- Referenced (heuristic): **${ok.length}**`,
      `- **Orphans (no substring match): ${orphans.length}**`,
      `- ${dbNote}`,
      '',
      '## Orphans (review before delete)',
      '',
      '| File | Web path |',
      '|------|-----------|',
      ...orphans.map((r) => `| \`${r.rel}\` | \`${r.webPath}\` |`),
      '',
      '## Referenced',
      '',
      '| File | Web path |',
      '|------|-----------|',
      ...ok.map((r) => `| \`${r.rel}\` | \`${r.webPath}\` |`),
      '',
      '---',
      '',
      '_Heuristic: basename or `/path` must appear in aggregated source, public text, seed, or optional SQLite `.dump`. Dynamic URLs or prod-only DB may cause false orphans._',
      '',
    ].join('\n')
  }

  if (outPath) {
    fs.writeFileSync(outPath, report, 'utf8')
    console.log(`Wrote ${outPath}`)
  } else {
    console.log(report)
  }

  console.error(`\nSummary: ${orphans.length} potential orphans / ${rows.length} assets`)
}

main()
