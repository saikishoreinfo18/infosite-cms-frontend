import {
  resolveMarketingFormsApiBase,
  type MarketingFormResponse,
} from '@/lib/marketingForms'

const UPSTREAM_TIMEOUT_MS = 30_000

function jsonError(message: string, status: number, data: Record<string, unknown> = {}) {
  return Response.json({ message, data }, { status })
}

export async function proxyMarketingForm(
  path: 'contact' | 'case-study',
  body: unknown,
): Promise<Response> {
  const upstream = `${resolveMarketingFormsApiBase().replace(/\/$/, '')}/${path}`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

  try {
    const upstreamRes = await fetch(upstream, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    })

    let payload: MarketingFormResponse = {}
    const raw = await upstreamRes.text()
    if (raw.trim()) {
      try {
        payload = JSON.parse(raw) as MarketingFormResponse
      } catch {
        payload = { message: raw }
      }
    }

    if (!upstreamRes.ok) {
      return jsonError(
        payload.message || `Form service responded ${upstreamRes.status}`,
        upstreamRes.status,
        payload.data || {},
      )
    }

    return Response.json({
      message: payload.message || 'Email sent successfully!',
      data: payload.data || {},
    })
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      return jsonError('Form service timed out', 504)
    }
    return jsonError('Form service unavailable', 502)
  } finally {
    clearTimeout(timeout)
  }
}
