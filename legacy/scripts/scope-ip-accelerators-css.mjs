/**
 * Scope ip-accelerators.php block under body.page-ip-accelerators.theme-v2-page.
 * @keyframes stay at root (dedented).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const cssPath = join(__dirname, '../public/legacy/css/pages-extra.css')
const startMarker = '/* ===== ip-accelerators.php ===== */'
const endMarker = '/* ===== ip-clair-ai.php ===== */'
const SCOPE = 'body.page-ip-accelerators.theme-v2-page'

const raw = readFileSync(cssPath, 'utf8')
const start = raw.indexOf(startMarker)
const end = raw.indexOf(endMarker)
if (start < 0 || end < 0 || end <= start) {
  console.error('Markers not found', { start, end })
  process.exit(1)
}

const head = raw.slice(0, start + startMarker.length)
const tail = raw.slice(end)
let rest = raw.slice(start + startMarker.length, end)

function transformRest(s) {
  const lines = s.split(/\r?\n/)
  const out = []
  for (const line of lines) {
    const t = line.trim()
    if (t.startsWith('@keyframes')) {
      out.push(line.replace(/^\s{4}/, ''))
      continue
    }
    if (/^\s*\/\//.test(line) || /^\s*\/\*/.test(t) || t === '') {
      out.push(line)
      continue
    }
    let next = line
    if (/^\s+\./.test(line) || /^\s+#/.test(line)) {
      next = next.replace(/^(\s+)\./, `$1${SCOPE} .`)
      next = next.replace(/^(\s+)#/, `$1${SCOPE} #`)
      next = next.replace(/,\s*\./g, `, ${SCOPE} .`)
      next = next.replace(/,\s*#/g, `, ${SCOPE} #`)
    }
    out.push(next)
  }
  return out.join('\n')
}

const newChunk = '\n' + transformRest(rest)
writeFileSync(cssPath, head + newChunk + tail, 'utf8')
console.log('OK accelerators:', cssPath)
