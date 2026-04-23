/** Public site origin (must match `serverURL` in Payload config). */
export function getPublicServerURL() {
  return (
    process.env.PAYLOAD_PUBLIC_SERVER_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'http://localhost:3000'
  )
}
