import type { CaseStudyFormPayload, ContactFormPayload, MarketingFormResponse } from '@/lib/marketingForms'

async function postMarketingForm(
  endpoint: '/api/contact' | '/api/case-study',
  payload: ContactFormPayload | CaseStudyFormPayload,
): Promise<MarketingFormResponse> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(payload),
  })

  let data: MarketingFormResponse = {}
  try {
    data = (await res.json()) as MarketingFormResponse
  } catch {
    data = { message: 'Unexpected response from server' }
  }

  if (!res.ok) {
    throw new Error(data.message || 'Submission failed')
  }

  return data
}

export function submitContactForm(payload: ContactFormPayload) {
  return postMarketingForm('/api/contact', payload)
}

function caseStudyKeyCandidates(caseStudyTitle: string) {
  const trimmed = caseStudyTitle.trim()
  const variants = [trimmed, trimmed.toLowerCase()]
  return [...new Set(variants.filter(Boolean))]
}

export async function submitCaseStudyForm(payload: CaseStudyFormPayload) {
  const candidates = caseStudyKeyCandidates(payload.caseStudyTitle)
  let lastError = 'Submission failed'

  for (const caseStudyTitle of candidates) {
    try {
      return await postMarketingForm('/api/case-study', { ...payload, caseStudyTitle })
    } catch (err) {
      lastError = err instanceof Error ? err.message : lastError
      if (!/not found/i.test(lastError)) {
        throw err
      }
    }
  }

  throw new Error(lastError)
}
