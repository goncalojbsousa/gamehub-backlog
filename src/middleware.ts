import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';
import playIds from '@/src/data/play-ids.json';
import { playParamKnown } from '@/src/lib/catalog/play-known';
import { CSP_REPORT_GROUP, CSP_REPORT_PATH, cspHeader } from '@/src/lib/security/csp';
import { LOCALE_HEADER, localeAction } from '@/src/lib/i18n/locale-route';
import { LOCALE_COOKIE, LOCALE_REDIRECTED_COOKIE } from '@/src/constants/locales';
import { isBotAgent } from '@/src/lib/i18n/browser-locale';
import { countViaOpen } from '@/src/lib/studio/via-edge';

const KNOWN_PLAY_IDS: ReadonlySet<string> = new Set(playIds as string[]);
/** A path that matches no page under a language: src/app/global-not-found.tsx answers it with a real 404. */
const NOT_FOUND_SEGMENT = '_g9k-not-found';

/**
 * Middleware function that runs on every request to apply security headers
 * and route-specific protections
 * @param request - The incoming Next.js request object
 * @returns NextResponse with security headers applied
 */
export function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname, search } = request.nextUrl;
  // Đường dẫn theo ngôn ngữ (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md):
  // no prefix is Vietnamese (served from /vi/...), /en/... is English.
  const action = localeAction({
    pathname,
    search,
    chosen: request.cookies.get(LOCALE_COOKIE)?.value,
    redirected: request.cookies.has(LOCALE_REDIRECTED_COOKIE),
    bot: isBotAgent(request.headers.get('user-agent') ?? ''),
    document: request.method === 'GET' && request.headers.get('sec-fetch-dest') === 'document' && !request.headers.has('rsc'),
  });

  // Soft-404 fix: a /play/<id> no game can have gets a real 404 here, before
  // the page streams behind the root loading screen with a 200 already sent.
  const pagePath = action.type === 'redirect' ? '' : action.path;
  const play = /^\/play\/([^/]+)\/?$/.exec(pagePath);
  const unknownGame = play !== null && !playParamKnown(play[1], KNOWN_PLAY_IDS);
  const locale = action.type === 'redirect' ? null : action.locale;

  // The address's language, for the page that answers an address matching nothing (global-not-found.tsx).
  const forward = new Headers(request.headers);
  if (locale) forward.set(LOCALE_HEADER, locale);
  else forward.delete(LOCALE_HEADER);
  const request_ = { request: { headers: forward } };

  // G5: an open of a studio link (/play/<game>?via=<code>) adds 1 to that studio's
  // daily total in the background; the page itself is unchanged (src/lib/studio/via-edge.ts).
  // Not on a redirect: the address it leads to is counted when it opens (doc 52).
  if (!unknownGame && action.type !== 'redirect') countViaOpen(request, event);

  // Create response object to modify headers
  let response: NextResponse;
  if (action.type === 'redirect') {
    response = NextResponse.redirect(new URL(action.to, request.url), action.status);
    // "Once": a session cookie, so the next root address in this visit stays Vietnamese.
    if (action.once) response.cookies.set(LOCALE_REDIRECTED_COOKIE, '1', { path: '/', sameSite: 'lax' });
    // Depends on the cookie: no shared cache may keep it for everyone.
    if (action.status === 307) response.headers.set('Cache-Control', 'private, no-store');
  } else if (unknownGame) {
    response = NextResponse.rewrite(new URL(`/${locale ?? 'vi'}/${NOT_FOUND_SEGMENT}`, request.url), request_);
  } else if (action.type === 'rewrite') {
    response = NextResponse.rewrite(new URL(action.to, request.url), request_);
  } else {
    response = NextResponse.next(request_);
  }
  
  // Apply essential security headers to all routes
  // These headers help protect against common web vulnerabilities
  // Game9K's own games (/g/) are played inside a frame of this site, and so is the studio
  // starter kit's sample (/kits/, framed by /studio/starter-kit; doc 72).
  // /chip-tv/ is the cartoon set framed by /chip/tv (doc 148).
  const ownGame = pathname.startsWith('/g/') || pathname.startsWith('/kits/') || pathname.startsWith('/chip-tv/');
  response.headers.set('X-Frame-Options', ownGame ? 'SAMEORIGIN' : 'DENY'); // Prevents clickjacking attacks
  response.headers.set('X-Content-Type-Options', 'nosniff'); // Prevents MIME type sniffing
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin'); // Controls referrer information
  // Camera is allowed for this origin only: the family-corner QR scanner uses
  // `getUserMedia({ video })` from /gamification. Microphone and geolocation
  // stay disabled everywhere.
  // Motion sensors are off for the page and every game frame in it (EMB-1, owner
  // 20/12/2026): no game here needs them, and they help fingerprint a device.
  response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), accelerometer=(), gyroscope=(), magnetometer=()'); // Restricts browser features
  
  // Content-Security-Policy in report-only mode (src/lib/security/csp.ts): nothing
  // is blocked; browsers report what would be to /api/csp-report, which logs it.
  response.headers.set('Content-Security-Policy-Report-Only', cspHeader(ownGame));
  response.headers.set('Reporting-Endpoints', `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"`);

  // game9khub.vercel.app and preview deployments serve the same pages as
  // game9k.com: keep them out of search results so Google sees one site.
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').split(':')[0].toLowerCase();
  if (host.endsWith('.vercel.app')) {
    response.headers.set('X-Robots-Tag', 'noindex');
  }

  // Apply additional security measures for admin routes
  // Admin routes require extra protection due to sensitive operations
  if (pathname.startsWith('/api/admin') || pagePath.startsWith('/admin')) {
    response.headers.set('X-Admin-Route', 'true'); // Custom header to identify admin routes
  }
  
  return response;
}

/**
 * Configuration object for the middleware
 * Defines which routes the middleware should run on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes) - Handled separately for better performance
     * - _next/static (static files) - No need for security headers on static assets
     * - _next/image (image optimization files) - Optimized images don't need processing
     * - favicon.ico (favicon file) - Static file that doesn't require middleware
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}; 