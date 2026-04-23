/**
 * Deletes local SQLite files (payload-site/payload.db + WAL/SHM) so the next
 * Payload connect can run a clean pushDevSchema. Use when schema push fails
 * mid-migration (e.g. duplicate index / payloadInitError).
 *
 * Then: pnpm run seed:legacy
 */
import { existsSync, unlinkSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
for (const name of ['payload.db', 'payload.db-wal', 'payload.db-shm']) {
  const p = join(root, name)
  if (existsSync(p)) {
    unlinkSync(p)
    console.log('Removed', p)
  }
}
console.log('SQLite reset complete. Run: pnpm run seed:legacy')
