import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('payload-token')?.value
  if (!token) {
    return NextResponse.next()
  }

  // Ensure server routes (admin + API) can resolve auth from the payload-token cookie.
  // This keeps auth consistent behind reverse proxy setups.
  if (!request.headers.get('authorization')) {
    const headers = new Headers(request.headers)
    headers.set('authorization', `JWT ${token}`)
    return NextResponse.next({
      request: { headers },
    })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}

