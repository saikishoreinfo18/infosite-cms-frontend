import config from '@/payload.config'
import { REST_DELETE, REST_GET, REST_OPTIONS, REST_PATCH, REST_POST, REST_PUT } from '@payloadcms/next/routes'

const configPromise = Promise.resolve(config as any)

const restGet = REST_GET(configPromise)
const restPost = REST_POST(configPromise)
const restDelete = REST_DELETE(configPromise)
const restPatch = REST_PATCH(configPromise)
const restPut = REST_PUT(configPromise)
const restOptions = REST_OPTIONS(configPromise)

const normalizeSetCookie = async (response: Response): Promise<Response> => {
  const raw = response.headers.get('set-cookie')
  if (!raw || !raw.includes('HttpOnly=true')) return response

  const headers = new Headers(response.headers)
  headers.set('set-cookie', raw.replace(/HttpOnly=true/gi, 'HttpOnly'))

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export const GET = async (request: Request, context: unknown) => normalizeSetCookie(await restGet(request, context as any))
export const POST = async (request: Request, context: unknown) => normalizeSetCookie(await restPost(request, context as any))
export const DELETE = async (request: Request, context: unknown) =>
  normalizeSetCookie(await restDelete(request, context as any))
export const PATCH = async (request: Request, context: unknown) =>
  normalizeSetCookie(await restPatch(request, context as any))
export const PUT = async (request: Request, context: unknown) => normalizeSetCookie(await restPut(request, context as any))
export const OPTIONS = async (request: Request, context: unknown) =>
  normalizeSetCookie(await restOptions(request, context as any))

