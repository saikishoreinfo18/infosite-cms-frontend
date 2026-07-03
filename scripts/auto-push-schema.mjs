/**
 * Push Payload schema to Postgres with auto-accept for Drizzle rename prompts.
 * Usage: node scripts/auto-push-schema.mjs
 */
import { spawn } from 'node:child_process'
import path from 'node:path'

const cwd = path.resolve(import.meta.dirname, '..')
const child = spawn(
  'pnpm',
  ['exec', 'tsx', 'scripts/push-schema-once.ts', ...(process.argv.includes('--home-structured') ? ['--home-structured'] : [])],
  { cwd, shell: true, stdio: ['pipe', 'inherit', 'inherit'], env: { ...process.env, PAYLOAD_FORCE_DRIZZLE_PUSH: 'true', PAYLOAD_DB_PUSH: 'true', NODE_ENV: 'development' } },
)

const timer = setInterval(() => {
  try {
    child.stdin.write('\n')
  } catch {
    // stdin closed
  }
}, 200)

// Stop piping after 8 minutes (enough for many Drizzle rename prompts).
setTimeout(() => clearInterval(timer), 8 * 60 * 1000)

child.on('exit', (code) => {
  clearInterval(timer)
  process.exit(code ?? 0)
})
