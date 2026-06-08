import { proxyMarketingForm } from '@/lib/marketingFormsProxy'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ message: 'Invalid JSON body', data: {} }, { status: 400 })
  }

  return proxyMarketingForm('case-study', body)
}
