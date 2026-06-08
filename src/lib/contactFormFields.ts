export function validateContactPayload(fields: {
  name: string
  email: string
  phoneNumber: string
}): string | null {
  if (!fields.name.trim()) return '"name" is required'
  if (!fields.email.trim()) return '"email" is required'
  if (!fields.phoneNumber.trim()) return '"phoneNumber" is not allowed to be empty'
  return null
}
