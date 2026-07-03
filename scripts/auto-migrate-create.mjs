/**
 * Run payload migrate:create and auto-select "create" (first option) on Drizzle prompts.
 */
import { spawn } from 'node:child_process'
import path from 'node:path'

const cwd = path.resolve(import.meta.dirname, '..')
const name = process.argv[2] || 'home_structured_blocks'

const child = spawn('pnpm', ['payload', 'migrate:create', name], {
  cwd,
  shell: true,
  stdio: ['pipe', 'pipe', 'inherit'],
  env: { ...process.env, PAYLOAD_FORCE_DRIZZLE_PUSH: 'true' },
})

let pending = ''
child.stdout.on('data', (chunk) => {
  const text = chunk.toString()
  process.stdout.write(text)
  pending += text
  if (/Is .+ (enum|table) created or renamed/.test(pending) || pending.includes('❯ +')) {
    child.stdin.write('\n')
    pending = ''
  }
})

child.on('exit', (code) => process.exit(code ?? 0))
