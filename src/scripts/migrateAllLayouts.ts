/**
 * Run all layout htmlEmbed → structured block migrations in dependency order.
 *
 * Usage:
 *   pnpm cms:migrate-all-layouts           # dry-run all
 *   pnpm cms:migrate-all-layouts --apply   # persist all
 *   pnpm cms:migrate-all-layouts --apply --skip-home
 */
import { spawnSync } from 'node:child_process'

const apply = process.argv.includes('--apply')
const skipHome = process.argv.includes('--skip-home')
const flag = apply ? '--apply' : ''

const steps: Array<{ name: string; script: string; args?: string[] }> = [
  { name: 'metrics-bar', script: 'cms:migrate-metrics-bar', args: flag ? [flag] : [] },
  { name: 'capability-layouts', script: 'cms:migrate-capability-layouts', args: flag ? [flag] : [] },
  { name: 'inner-layouts', script: 'cms:migrate-inner-layouts', args: flag ? [flag] : [] },
  { name: 'marketing-landings', script: 'cms:migrate-marketing-landings', args: flag ? [flag] : [] },
  { name: 'page-faqs', script: 'cms:migrate-page-faqs', args: flag ? [flag] : [] },
]

if (!skipHome) {
  steps.push({
    name: 'home-structured',
    script: 'pages:migrate-home-structured',
    args: flag ? [flag] : [],
  })
}

console.log(`[migrate-all] ${apply ? 'APPLY' : 'DRY-RUN'} — ${steps.length} step(s)${skipHome ? ' (home skipped)' : ''}\n`)

for (const step of steps) {
  console.log(`\n=== ${step.name} ===`)
  const result = spawnSync('pnpm', [step.script, ...(step.args || [])], {
    stdio: 'inherit',
    shell: true,
    cwd: process.cwd(),
    env: { ...process.env, PAYLOAD_MIGRATING: 'true', PAYLOAD_DB_PUSH: 'false' },
  })
  if (result.status !== 0) {
    console.error(`[migrate-all] Step "${step.name}" failed (exit ${result.status})`)
    process.exit(result.status ?? 1)
  }
}

console.log('\n[migrate-all] Complete. Run: pnpm cms:audit-html-embeds')
process.exit(0)
