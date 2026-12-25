/**
 * Reads a game's page the way a reviewer would first: can it be framed, does it
 * bring ads, trackers or gambling, does it report rounds. Pure, so the studio
 * tester, the submission API and tools/catalog/check-live.mjs agree.
 *
 * It only sees text. Passing means "nothing found", never "approved": a person
 * still plays every game before players see it.
 */

/** Adult, pop-up and push-prompt ad networks. Children play here, so one is enough to refuse. */
export const UNSAFE_ADS = /\b(?:pemsrv|magsrv|exosrv|realsrv|exoclick|juicyads|trafficjunky|popads|popcash|propellerads|adsterra|highperformanceformat|adult-puzzles)\.(?:com|net|org)/i;
const ADS = /\b(?:googlesyndication\.com|doubleclick\.net|imasdk\.googleapis\.com|adinplay\.com|gamedistribution\.com|api\.gamemonetize\.com|applixir\.com|unityads\.unity3d\.com)/i;
const TRACKERS = /\b(?:google-analytics\.com|googletagmanager\.com|connect\.facebook\.net|hotjar\.com|clarity\.ms|mc\.yandex\.ru|analytics\.tiktok\.com)/i;
const GAMBLING = /\b(?:casino|poker|blackjack|baccarat|roulette|jackpot|slot machine|sports ?bet(?:ting)?|lottery|real money|pachinko|đánh bạc|cá cược|cá độ|xóc đĩa|tài xỉu|nổ hũ)\b/iu;
const INSECURE = /\b(?:src|href)\s*=\s*["']http:\/\/(?!www\.w3\.org)/i;
const VIEWPORT = /<meta[^>]+name\s*=\s*["']?viewport/i;
const PORTAL_SDK = /PokiSDK|CrazyGames\.SDK|poki-sdk|crazygames-sdk/;

export type ScanId = 'open' | 'frame' | 'safe' | 'noAds' | 'noTrackers' | 'noGambling' | 'secure' | 'mobile' | 'rounds';
export const SCAN_IDS: readonly ScanId[] = ['open', 'frame', 'safe', 'noAds', 'noTrackers', 'noGambling', 'secure', 'mobile', 'rounds'];
/** Without these the game cannot run on Game9K at all, so it cannot be sent. */
export const BLOCKING: readonly ScanId[] = ['open', 'frame', 'safe'];
/** How the game reports rounds: our script, another portal's (the automatic mode can use it), or not at all. */
export type RoundsFrom = 'g9k' | 'portal' | 'none';

export interface ScanReport {
    checks: Record<ScanId, 'pass' | 'fail' | 'skip'>;
    rounds: RoundsFrom;
    /** The address, or a redirect on the way, lands on Game9K itself (P0): never sent to QA. */
    ownDomain?: true;
}

/** Does the game's server let another site put it in a frame? */
export function frameAllowed(xFrameOptions: string | null, csp: string | null): boolean {
    const directive = csp?.split(/[;,]/).map((d) => d.trim()).find((d) => /^frame-ancestors\b/i.test(d));
    // frame-ancestors wins over X-Frame-Options when both are there.
    if (directive) return directive.split(/\s+/).slice(1).some((s) => s === '*' || s === 'https:' || /game9k/i.test(s));
    return !xFrameOptions?.trim();
}

/** `html` is the game's page; `scripts` the text of its own script files. */
export function scanGame(page: { status: number; isHtml: boolean; xFrameOptions: string | null; csp: string | null; html: string; scripts: string[]; title?: string }): ScanReport {
    const open = page.status >= 200 && page.status < 300 && page.isHtml;
    const all = [page.html, ...page.scripts].join('\n');
    const rounds: RoundsFrom = /\bG9K\s*\.\s*round(?:Start|End)|\bg9k\.js\b|g9k:round_/.test(all) ? 'g9k' : PORTAL_SDK.test(all) ? 'portal' : 'none';
    const verdict = (good: boolean) => (open ? (good ? 'pass' : 'fail') : 'skip');
    return {
        checks: {
            open: open ? 'pass' : 'fail',
            frame: verdict(frameAllowed(page.xFrameOptions, page.csp)),
            safe: verdict(!UNSAFE_ADS.test(all)),
            noAds: verdict(!ADS.test(all)),
            noTrackers: verdict(!TRACKERS.test(all)),
            // Words only count where a player reads them: the page and its name, not a library's code.
            noGambling: verdict(!GAMBLING.test(`${page.title ?? ''}\n${page.html}`)),
            secure: verdict(!INSECURE.test(page.html)),
            mobile: verdict(VIEWPORT.test(page.html)),
            rounds: verdict(rounds !== 'none'),
        },
        rounds,
    };
}

/** The game's own script files named in its page, in order, at most `max`. */
export function ownScripts(html: string, pageUrl: string, max = 6): string[] {
    const origin = new URL(pageUrl).origin;
    const found: string[] = [];
    for (const m of html.matchAll(/<script\b[^>]*?\bsrc\s*=\s*["']?([^"'\s>]+)/gi)) {
        try {
            const url = new URL(m[1], pageUrl);
            if (url.origin === origin && !found.includes(url.href)) found.push(url.href);
        } catch {
            /* not an address */
        }
        if (found.length >= max) break;
    }
    return found;
}

export const blockers = (report: ScanReport): ScanId[] => BLOCKING.filter((id) => report.checks[id] === 'fail');
