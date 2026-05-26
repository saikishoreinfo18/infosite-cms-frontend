/**
 * Server-side proxy for the AI chat bot.
 *
 * Keeps the upstream Lambda URL out of the client bundle and gives us a single
 * place to add validation, rate limiting, or auth later. Configure
 * `LAMBDA_CHAT_URL` to override the default upstream.
 *
 * Request:  { prompt: string }
 * Response: { reply: string }  on success (200)
 *           { error: string }  on validation/upstream failure (400 / 502 / 504)
 */

import { resolveAiSearchEnabled } from '@/lib/aiSearch'
import { getPayloadClient } from '@/lib/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const DEFAULT_UPSTREAM =
  'https://3o7ekqdrliagaa2rnwdtiiylcm0yimrt.lambda-url.us-east-1.on.aws/api/chat'

const MAX_PROMPT_LENGTH = 4000
const UPSTREAM_TIMEOUT_MS = 30_000

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status })
}

export async function POST(request: Request) {
  const payload = await getPayloadClient()
  const siteSettings = await payload.findGlobal({ slug: 'siteSettings', depth: 0 }).catch(() => null)
  if (!resolveAiSearchEnabled(siteSettings)) {
    return jsonError('AI search is disabled', 403)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonError('Invalid JSON body', 400)
  }

  const prompt = (body as { prompt?: unknown })?.prompt
  if (typeof prompt !== 'string') {
    return jsonError('Missing prompt', 400)
  }
  const trimmed = prompt.trim()
  if (!trimmed) {
    return jsonError('Prompt is empty', 400)
  }
  if (trimmed.length > MAX_PROMPT_LENGTH) {
    return jsonError(`Prompt exceeds ${MAX_PROMPT_LENGTH} characters`, 400)
  }

  const upstream = process.env.LAMBDA_CHAT_URL?.trim() || DEFAULT_UPSTREAM

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)
  try {
    const upstreamRes = await fetch(upstream, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'text/plain, application/json' },
      body: JSON.stringify({ prompt: trimmed }),
      signal: controller.signal,
      cache: 'no-store',
    })

    const raw = await upstreamRes.text()
    if (!upstreamRes.ok) {
      return jsonError(
        `Upstream chat service responded ${upstreamRes.status}`,
        502,
      )
    }

    /** Upstream returns plain text. If it ever returns JSON with a `reply`
     * field, prefer that; otherwise treat the whole body as the reply. */
    let reply = raw
    if (raw.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as { reply?: unknown; message?: unknown }
        if (typeof parsed.reply === 'string') reply = parsed.reply
        else if (typeof parsed.message === 'string') reply = parsed.message
      } catch {
        /** Fall back to the raw text. */
      }
    }

    return Response.json({ reply })
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      return jsonError('Chat service timed out', 504)
    }
    return jsonError('Chat service unavailable', 502)
  } finally {
    clearTimeout(timeout)
  }
}
