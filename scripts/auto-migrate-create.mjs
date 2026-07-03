/**
 * Run payload migrate:create and auto-select "create" on Drizzle rename prompts.
 * Usage: node scripts/auto-migrate-create.mjs [migration_name]
 */
import { spawn } from 'node:child_process'
import path from 'node:path'

const cwd = path.resolve(import.meta.dirname, '..')
const name = process.argv[2] || 'home_structured_blocks'

const child = spawn('pnpm', ['payload', 'migrate:create', name], {
  cwd,
  shell: true,
  stdio: ['pipe', 'pipe', 'inherit'],
  env: { ...process.env, PAYLOAD_FORCE_DRIZZLE_PUSH: 'true', NODE_ENV: 'development' },
})

let buf = ''
child.stdout.on('data', (chunk) => {
  const text = chunk.toString()
  process.stdout.write(text)
  buf += text
  if (buf.length > 8000) buf = buf.slice(-4000)
  if (/created or renamed from another/i.test(buf)) {
    child.stdin.write('\r\n')
    buf = ''
  }
})

// Fallback: keep sending enter in case prompts are missed (hanji TTY).
const timer = setInterval(() => {
  try {
    child.stdin.write('\r\n')
  } catch {
    // closed
  }
}, 400)

child.on('exit', (code) => {
  clearInterval(timer)
  process.exit(code ?? 0)
})
