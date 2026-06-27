/**
 * Scope ip-clair-ai.php block in pages-extra.css under body.page-ip-clair.theme-v2-page
 * so :root / body / .glass-panel no longer affect the whole site. @keyframes stay unscoped.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const cssPath = join(__dirname, '../public/legacy/css/pages-extra.css')
const startMarker = '/* ===== ip-clair-ai.php ===== */'
const endMarker = '/* ===== service-detail.php ===== */'
const SCOPE = 'body.page-ip-clair.theme-v2-page'

const raw = readFileSync(cssPath, 'utf8')
const start = raw.indexOf(startMarker)
const end = raw.indexOf(endMarker)
if (start < 0 || end < 0 || end <= start) {
  console.error('Markers not found')
  process.exit(1)
}

const head = raw.slice(0, start + startMarker.length)
const tail = raw.slice(end)
let chunk = raw.slice(start + startMarker.length, end)

// Strip leading comments until :root
chunk = chunk.replace(/^\s*\/\* VARIABLES \*\/\s*/, '\n')

const rootMatch = chunk.match(/^\s*:root\s*\{/)
if (!rootMatch) {
  console.error('No :root in ip-clair chunk')
  process.exit(1)
}

let pos = chunk.indexOf(':root')
const afterRootStart = chunk.indexOf('{', pos) + 1
let depth = 1
let i = afterRootStart
while (i < chunk.length && depth > 0) {
  const c = chunk[i]
  if (c === '{') depth += 1
  if (c === '}') depth -= 1
  i += 1
}
const rootBody = chunk.slice(afterRootStart, i - 1)
chunk = chunk.slice(i)

const bodyMatch = chunk.match(/^\s*body\s*\{/)
if (!bodyMatch) {
  console.error('No body block after :root')
  process.exit(1)
}
pos = chunk.indexOf('body')
const afterBodyStart = chunk.indexOf('{', pos) + 1
depth = 1
i = afterBodyStart
while (i < chunk.length && depth > 0) {
  const c = chunk[i]
  if (c === '{') depth += 1
  if (c === '}') depth -= 1
  i += 1
}
const bodyBody = chunk.slice(afterBodyStart, i - 1)
let rest = chunk.slice(i)

const mergedInner = []
for (const line of rootBody.split(/\r?\n/)) {
  const t = line.trim()
  if (!t) continue
  mergedInner.push(line)
}
for (const line of bodyBody.split(/\r?\n/)) {
  const t = line.trim()
  if (!t) continue
  if (t.startsWith('background-color:')) {
    mergedInner.push('        background-color: transparent !important;')
    continue
  }
  if (t.startsWith('font-family:')) {
    mergedInner.push('        font-family: var(--bs-body-font-family, system-ui, sans-serif);')
    continue
  }
  mergedInner.push(line)
}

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

const newChunk = [
  '',
  `${SCOPE} {`,
  ...mergedInner,
  '    }',
  '',
  transformRest(rest),
].join('\n')

writeFileSync(cssPath, head + newChunk + tail, 'utf8')
console.log('OK:', cssPath)
