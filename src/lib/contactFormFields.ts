/** Common personal / free email providers — contact form requires a work email. */
const BLOCKED_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'outlook.in',
  'hotmail.com',
  'hotmail.co.uk',
  'hotmail.fr',
  'live.com',
  'msn.com',
  'yahoo.com',
  'yahoo.co.in',
  'yahoo.co.uk',
  'ymail.com',
  'rocketmail.com',
  'aol.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'protonmail.com',
  'proton.me',
  'pm.me',
  'mail.com',
  'gmx.com',
  'gmx.net',
  'zoho.com',
  'yandex.com',
  'yandex.ru',
  'mail.ru',
  'rediffmail.com',
  'inbox.com',
  'fastmail.com',
  'tutanota.com',
  'hey.com',
])

export const BUSINESS_EMAIL_REQUIRED_MESSAGE =
  'Please use your work email address. Personal providers such as Gmail, Outlook, and Yahoo are not accepted.'

function normalizeEmailDomain(email: string): string | null {
  const trimmed = email.trim().toLowerCase()
  const at = trimmed.lastIndexOf('@')
  if (at <= 0 || at === trimmed.length - 1) return null
  const domain = trimmed.slice(at + 1).replace(/\.+$/, '')
  if (!domain || !domain.includes('.')) return null
  return domain
}

export function isPersonalEmailDomain(email: string): boolean {
  const domain = normalizeEmailDomain(email)
  if (!domain) return false
  if (BLOCKED_EMAIL_DOMAINS.has(domain)) return true
  // Block provider subdomains when present (e.g. mail.yahoo.com).
  for (const blocked of BLOCKED_EMAIL_DOMAINS) {
    if (domain.endsWith(`.${blocked}`)) return true
  }
  return false
}

export function validateBusinessEmail(email: string): string | null {
  const trimmed = email.trim()
  if (!trimmed) return '"email" is required'
  if (!normalizeEmailDomain(trimmed)) return 'Please enter a valid email address'
  if (isPersonalEmailDomain(trimmed)) return BUSINESS_EMAIL_REQUIRED_MESSAGE
  return null
}

export function validateContactPayload(fields: {
  name: string
  email: string
  phoneNumber: string
}): string | null {
  if (!fields.name.trim()) return '"name" is required'
  const emailError = validateBusinessEmail(fields.email)
  if (emailError) return emailError
  if (!fields.phoneNumber.trim()) return '"phoneNumber" is not allowed to be empty'
  return null
}
