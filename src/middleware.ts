import { NextRequest, NextResponse } from 'next/server'
import calculatorSlugs from '@/data/calculatorSlugs.json'

const PUBLIC_FILE = /\.(.*)$/
const locales = ['en', 'sr', 'ru']
const defaultLocale = 'en'

// The planting calculator is the only page whose slug differs per language, so
// a locale-less link to it has to be translated as well as prefixed. Without
// this, sharing `/planting-calculator` 404s for every visitor whose cookie or
// Accept-Language is not English — the prefix would be `/sr`, which serves the
// Serbian slug only. Keep in sync via src/data/calculatorSlugs.json.
const CALCULATOR_SLUGS = calculatorSlugs as Record<string, string>
const CALCULATOR_SLUG_SET = new Set(Object.values(CALCULATOR_SLUGS))

function getPreferredLocale(req: NextRequest): string {
  const acceptLang = req.headers.get('accept-language')
  if (acceptLang) {
    const preferred = acceptLang.split(',').map(lang => lang.trim().split(';')[0])
    const matched = preferred.find(lang =>
      locales.includes(lang.split('-')[0]) // match 'en-US' to 'en'
    )
    if (matched) return matched.split('-')[0]
  }
  return defaultLocale
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Canonical host: send the apex (non-www) to www with a PERMANENT (308)
  // redirect so link equity consolidates on one host. www is the canonical
  // host used by canonical tags, hreflang, sitemap, and robots.txt.
  const host = req.headers.get('host')
  if (host === 'euroduokalem.com') {
    const url = req.nextUrl.clone()
    url.host = 'www.euroduokalem.com'
    return NextResponse.redirect(url, 308)
  }

  // Skip static files and API routes.
  //
  // The locale test matches a whole path SEGMENT. `startsWith('/en')` also
  // matched `/en-US`, `/english`, `/enquiry` — those skipped this redirect,
  // reached `[lang]` with a bogus locale, and crashed the dictionary lookup
  // with a 500 instead of 404ing.
  if (
    pathname.startsWith('/api') ||
    PUBLIC_FILE.test(pathname) ||
    locales.some(
      (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
    )
  ) {
    return NextResponse.next()
  }

  // Check for saved cookie
  const cookieLocale = req.cookies.get('lang')?.value
  const preferredLocale = cookieLocale || getPreferredLocale(req)

  // Redirect to detected locale, translating a localized slug on the way so
  // the redirect lands on a page that exists in that language.
  const segments = pathname.split('/')
  if (segments[1] && CALCULATOR_SLUG_SET.has(segments[1])) {
    segments[1] = CALCULATOR_SLUGS[preferredLocale] ?? segments[1]
  }

  const url = req.nextUrl.clone()
  url.pathname = `/${preferredLocale}${segments.join('/')}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next|favicon.ico).*)'],
}
