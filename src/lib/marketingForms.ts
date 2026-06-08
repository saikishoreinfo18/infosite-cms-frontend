export const DEFAULT_MARKETING_FORMS_API_BASE =
  'https://fqd16nvoxi.execute-api.us-east-1.amazonaws.com/dev'

/** Default sent when the user does not pick a country code in the UI. */
export const DEFAULT_CONTACT_COUNTRY_CODE = '+1'

export type ContactFormPayload = {
  name: string
  email: string
  phoneNumber: string
  countryCode: string
  text: string
  template: 'CONTACT_US'
}

export type CaseStudyFormPayload = {
  name: string
  email: string
  companyName: string
  caseStudyTitle: string
}

export type MarketingFormResponse = {
  message?: string
  data?: Record<string, unknown>
}

export function resolveMarketingFormsApiBase() {
  return process.env.MARKETING_FORMS_API_BASE?.trim() || DEFAULT_MARKETING_FORMS_API_BASE
}

/**
 * Maps UI fields to the contact API body.
 * API fields: name, email, phoneNumber, countryCode, text, template.
 * firstName/lastName are only kept for legacy HTML embeds still in the CMS.
 */
export function buildContactPayload(fields: {
  name?: string
  firstName?: string
  lastName?: string
  email?: string
  message?: string
  phoneNumber?: string
}): ContactFormPayload {
  const firstName = (fields.firstName || '').trim()
  const lastName = (fields.lastName || '').trim()
  const name =
    (fields.name || '').trim() || [firstName, lastName].filter(Boolean).join(' ').trim()

  return {
    name,
    email: (fields.email || '').trim(),
    phoneNumber: (fields.phoneNumber || '').trim(),
    countryCode: DEFAULT_CONTACT_COUNTRY_CODE,
    text: (fields.message || '').trim(),
    template: 'CONTACT_US',
  }
}

export function buildCaseStudyPayload(fields: {
  name?: string
  email?: string
  companyName?: string
  caseStudyTitle?: string
}): CaseStudyFormPayload {
  return {
    name: (fields.name || '').trim(),
    email: (fields.email || '').trim(),
    companyName: (fields.companyName || '').trim(),
    caseStudyTitle: (fields.caseStudyTitle || '').trim(),
  }
}
