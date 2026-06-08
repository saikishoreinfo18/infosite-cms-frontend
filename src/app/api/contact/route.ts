import { validateContactPayload } from '@/lib/contactFormFields'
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

  const row = body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
  const validationError = validateContactPayload({
    name: String(row.name || ''),
    email: String(row.email || ''),
    phoneNumber: String(row.phoneNumber || ''),
  })
  if (validationError) {
    return Response.json({ message: validationError, data: {} }, { status: 400 })
  }

  return proxyMarketingForm('contact', body)
}
