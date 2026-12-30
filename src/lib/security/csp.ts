/**
 * Content-Security-Policy, in report-only mode (owner 20/12/2026; QA report
 * docs/kiem-thu/2026-12-ky-thuat.md SEC-1). Nothing is blocked yet: browsers
 * send what would have been blocked to /api/csp-report, which logs it. Once
 * the logs are quiet, the same policy can be sent as Content-Security-Policy.
 *
 * Every source below is one Game9K uses today (19–20/12/2026):
 *  - scripts: our own, plus Microsoft Clarity after an adult agrees (doc 37);
 *    'unsafe-inline' because Next.js writes inline hydration scripts without a
 *    nonce (moving to nonces is the step before enforcing);
 *  - images: game covers (GamePix, GameMonetize, htmlgames), sign-in
 *    avatars (Google, Discord, Steam, Zalo), Clarity;
 *  - connections: our own API, Clarity, and for Xe ủi tuyết's online rooms the
 *    Supabase Realtime project and the PeerJS server (public/g/realtime-config.js);
 *  - frames: our own games, plus any https game: curated hosts (play.gamepix.com,
 *    html5.gamemonetize.co, cdn.htmlgames.com), studio builds on their own
 *    domains and links tested in /playground/test-game. A policy on this page
 *    cannot limit what runs inside those frames (see EMB-1);
 *    YouTube guides (www.youtube-nocookie.com, doc 159) load only after an adult presses play;
 *  - Game9K's own guide clips and their first pictures: video.game9k.com (doc 159);
 *  - forms: our own, and the sign-in pages the OAuth providers send people to.
 *
 * Known report (QA crawl 20/12/2026, 80 pages): `script-src eval` on 62 pages,
 * from Zod 4 probing `Function("")` to pick its fast parser. Harmless: under an
 * enforced policy the probe fails and Zod parses without eval. /api/csp-report
 * sums these into one line every 10 minutes. Since 21/12/2026 every browser module
 * that makes a schema imports src/lib/zod-jitless.ts first, which turns the probe
 * off (z.config({ jitless: true })) only where Zod is loaded: no cost on pages
 * without Zod. tests/player/zod-jitless.test.ts keeps every import in line.
 */

export const CSP_REPORT_PATH = '/api/csp-report';
export const CSP_REPORT_GROUP = 'csp';

const SUPABASE = 'dqvyocmurgutmcksexts.supabase.co';

export const CSP_SOURCES: Readonly<Record<string, readonly string[]>> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", 'https://www.clarity.ms', 'https://*.clarity.ms'],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': [
        "'self'", 'data:', 'blob:',
        'https://img.gamepix.com', 'https://img.gamemonetize.com', 'https://cdn.htmlgames.com', 'https://www.htmlgames.com',
        'https://lh3.googleusercontent.com', 'https://lh4.googleusercontent.com', 'https://lh5.googleusercontent.com', 'https://lh6.googleusercontent.com',
        'https://cdn.discordapp.com', 'https://avatars.steamstatic.com', 'https://*.zadn.vn',
        'https://*.clarity.ms', 'https://video.game9k.com',
    ],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", 'https://*.clarity.ms', `https://${SUPABASE}`, `wss://${SUPABASE}`, 'https://0.peerjs.com', 'wss://0.peerjs.com'],
    'frame-src': ["'self'", 'https:'],
    'media-src': ["'self'", 'data:', 'blob:', 'https://video.game9k.com'],
    'worker-src': ["'self'", 'blob:'],
    'manifest-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'", 'https://accounts.google.com', 'https://discord.com', 'https://steamcommunity.com', 'https://oauth.zaloapp.com'],
};

/** The policy text. `framedBySelf`: Game9K's own games (/g/) run in a frame of this site. */
export function cspHeader(framedBySelf = false): string {
    const parts = Object.entries(CSP_SOURCES).map(([directive, sources]) => `${directive} ${sources.join(' ')}`);
    parts.push(`frame-ancestors ${framedBySelf ? "'self'" : "'none'"}`);
    parts.push(`report-uri ${CSP_REPORT_PATH}`);
    parts.push(`report-to ${CSP_REPORT_GROUP}`);
    return parts.join('; ');
}

/** One violation, trimmed to what the log needs: no query strings (they may carry codes). */
export interface CspViolation {
    directive: string;
    blocked: string;
    page: string;
    source?: string;
    line?: number;
}

function stripQuery(value: unknown): string {
    if (typeof value !== 'string') return '';
    const cut = value.split(/[?#]/)[0];
    return cut.slice(0, 200);
}

/**
 * Both report formats: the old `{ "csp-report": {...} }` (report-uri, Firefox,
 * Safari) and the Reporting API's `[{ type: "csp-violation", body: {...} }]`.
 */
export function parseCspReports(payload: unknown): CspViolation[] {
    const bodies: Record<string, unknown>[] = [];
    if (Array.isArray(payload)) {
        for (const r of payload) {
            if (r && typeof r === 'object' && (r as { type?: unknown }).type === 'csp-violation') {
                const body = (r as { body?: unknown }).body;
                if (body && typeof body === 'object') bodies.push(body as Record<string, unknown>);
            }
        }
    } else if (payload && typeof payload === 'object' && 'csp-report' in payload) {
        const body = (payload as Record<string, unknown>)['csp-report'];
        if (body && typeof body === 'object') bodies.push(body as Record<string, unknown>);
    }
    return bodies.slice(0, 20).map((b) => {
        const line = Number(b.lineNumber ?? b['line-number']);
        return {
            directive: stripQuery(b.effectiveDirective ?? b['effective-directive'] ?? b['violated-directive']),
            blocked: stripQuery(b.blockedURL ?? b['blocked-uri']),
            page: stripQuery(b.documentURL ?? b['document-uri']),
            ...(b.sourceFile || b['source-file'] ? { source: stripQuery(b.sourceFile ?? b['source-file']) } : {}),
            ...(Number.isFinite(line) && line > 0 ? { line } : {}),
        };
    }).filter((v) => v.directive);
}
