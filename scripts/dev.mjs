/**
 * Safer local dev startup for Windows:
 * - frees a stale port / Next dev lock (common cause of instant crashes)
 * - raises Node heap for webpack + Payload
 *
 * Usage:
 *   pnpm dev
 *   pnpm dev:clean     # also deletes .next cache
 */
import { spawn } from 'node:child_process'
import { execSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const portArg = process.argv.find((arg) => arg.startsWith('--port='))
const port = portArg ? portArg.split('=')[1] : String(process.env.PORT || '3000')
const clean = process.argv.includes('--clean')
const killStale = !process.argv.includes('--no-kill')

function mergeNodeOptions(existing, extra) {
  const parts = String(existing || '')
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.includes(extra)) parts.push(extra)
  return parts.join(' ')
}

function freePort(targetPort) {
  try {
    if (process.platform === 'win32') {
      const out = execSync(`netstat -ano | findstr :${targetPort}`, { encoding: 'utf8' })
      const pids = new Set()
      for (const line of out.split(/\r?\n/)) {
        if (!line.includes('LISTENING')) continue
        const parts = line.trim().split(/\s+/)
        const pid = parts[parts.length - 1]
        if (pid && /^\d+$/.test(pid) && pid !== '0') pids.add(pid)
      }
      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' })
          console.log(`[dev] Stopped stale process on port ${targetPort} (PID ${pid})`)
        } catch {
          // already gone
        }
      }
      return
    }

    execSync(`lsof -ti tcp:${targetPort} | xargs -r kill -9`, { stdio: 'ignore', shell: true })
  } catch {
    // port already free
  }
}

function removeDevLock() {
  const lock = join(process.cwd(), '.next', 'dev', 'lock')
  if (!existsSync(lock)) return
  try {
    rmSync(lock)
    console.log('[dev] Removed stale .next/dev/lock')
  } catch {
    // ignore
  }
}

if (clean) {
  const nextDir = join(process.cwd(), '.next')
  if (existsSync(nextDir)) {
    rmSync(nextDir, { recursive: true, force: true })
    console.log('[dev] Cleared .next cache')
  }
}

if (killStale) {
  freePort(port)
  removeDevLock()
}

const env = {
  ...process.env,
  NODE_OPTIONS: mergeNodeOptions(process.env.NODE_OPTIONS, '--max-old-space-size=4096'),
}

console.log(`[dev] Starting Next.js on port ${port} (heap limit raised)`)

const child = spawn('next', ['dev', '--webpack', '-p', port], {
  stdio: 'inherit',
  shell: true,
  env,
})

child.on('exit', (code, signal) => {
  if (signal) {
    console.error(`[dev] Exited due to signal: ${signal}`)
    process.exit(1)
  }
  process.exit(code ?? 0)
})

child.on('error', (error) => {
  console.error('[dev] Failed to start:', error)
  process.exit(1)
})
