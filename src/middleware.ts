import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';
import playIds from '@/src/data/play-ids.json';
import { playParamKnown } from '@/src/lib/catalog/play-known';
import { CSP_REPORT_GROUP, CSP_REPORT_PATH, cspHeader } from '@/src/lib/security/csp';
import { countViaOpen } from '@/src/lib/studio/via-edge';

const KNOWN_PLAY_IDS: ReadonlySet<string> = new Set(playIds as string[]);
/** A path that matches no route: Next answers it with not-found.tsx and a real 404. */
const NOT_FOUND_PATH = '/_g9k-not-found';

/**
 * Middleware function that runs on every request to apply security headers
 * and route-specific protections
 * @param request - The incoming Next.js request object
 * @returns NextResponse with security headers applied
 */
export function middleware(request: NextRequest, event: NextFetchEvent) {
  // Soft-404 fix: a /play/<id> no game can have gets a real 404 here, before
  // the page streams behind the root loading screen with a 200 already sent.
  const play = /^\/play\/([^/]+)\/?$/.exec(request.nextUrl.pathname);
  const unknownGame = play !== null && !playParamKnown(play[1], KNOWN_PLAY_IDS);

  // G5: an open of a studio link (/play/<game>?via=<code>) adds 1 to that studio's
  // daily total in the background; the page itself is unchanged (src/lib/studio/via-edge.ts).
  if (!unknownGame) countViaOpen(request, event);

  // Create response object to modify headers
  const response = unknownGame ? NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url)) : NextResponse.next();
  
  // Apply essential security headers to all routes
  // These headers help protect against common web vulnerabilities
  // Game9K's own games (/g/) are played inside a frame of this site.
  const ownGame = request.nextUrl.pathname.startsWith('/g/');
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
  if (request.nextUrl.pathname.startsWith('/api/admin') || 
      request.nextUrl.pathname.startsWith('/admin')) {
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