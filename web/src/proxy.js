import { NextResponse } from 'next/server'

const LOCALES = ['en', 'ar', 'ru']
// Public pages live under /[locale]. English is served without a prefix.
export function proxy(request) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1]
  if (first === 'en') {
    const url = request.nextUrl.clone()
    url.pathname = pathname.replace(/^\/en(\/|$)/, '/') || '/'
    return NextResponse.redirect(url, 308)
  }
  if (LOCALES.includes(first)) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = `/en${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}
export const config = {
  matcher: ['/((?!_next/|api/|admin$|admin/|partner$|partner/|mascot/|sitemap\\.xml$|robots\\.txt$|llms\\.txt$|manifest\\.webmanifest$|.*\\.[a-zA-Z0-9]+$).*)'],
}
