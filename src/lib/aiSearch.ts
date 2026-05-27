/** True only when AI search is explicitly enabled in Site Settings. */
export function resolveAiSearchEnabled(settings: unknown): boolean {
  if (!settings || typeof settings !== 'object') return false
  return (settings as { aiSearchEnabled?: boolean }).aiSearchEnabled === true
}
