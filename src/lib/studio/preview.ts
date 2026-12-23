/**
 * G3 · "Xem trước" on /studio/submit: the studio's link in Game9K's own play frame before it is
 * sent (docs/nghiep-vu/56-xem-truoc-va-studio-khong-nguoi-quan-ly.md). Pure and client-safe.
 *
 * Same as on the shelf (/play/[id]):
 *  - the frame: `frameSandbox` (src/lib/player/sandbox.ts), the same `allow` list, no referrer;
 *  - the SDK: messages from public/g/g9k.js, read by the same `parseSdkMessage`, from the game's
 *    own origin only (or "null" from our own opaque frame);
 *  - the CSP: the page is served by the same middleware, so the same policy applies to the frame.
 * Unlike the shelf, nothing is recorded: no play session, no score, no soft-launch numbers. The
 * preview lives in the studio's browser tab only; no one else can open it.
 */
import { frameSandbox, type FrameSandbox } from '@/src/lib/player/sandbox';
import { gameOrigin, parseSdkMessage } from '@/src/lib/player/playSession';
import { inspect, type FrameEvent } from '@/src/lib/playground/inspector';
import { blockers, type ScanReport } from './scan';
import { isGame9kUrl, isHttpsUrl } from './fields';

/** Phone (iPhone 12–16, most Android) and laptop viewports, in CSS pixels. */
export const PREVIEW_SIZES = { phone: [390, 844], laptop: [1440, 900] } as const;
export type PreviewSize = keyof typeof PREVIEW_SIZES;

/** The play page's frame features (play-game-frame.tsx): no motion sensors, no microphone. */
export const PLAY_FRAME_ALLOW = 'autoplay; fullscreen; gamepad';

export interface PreviewFrame extends FrameSandbox {
    allow: string;
    referrerPolicy: 'no-referrer';
}

/** The frame a studio game gets on the shelf. A studio game is never one of Game9K's own (`own` false). */
export function previewFrame(url: string, pageOrigin: string): PreviewFrame {
    return { ...frameSandbox(url, pageOrigin, false), allow: PLAY_FRAME_ALLOW, referrerPolicy: 'no-referrer' };
}

/** A tester keeps no saves (docs/nghiep-vu/100): the game is told at once, and uses its own storage instead of waiting. */
export function answerSaves(e: Pick<MessageEvent, 'data' | 'source'>): void {
    if ((e.data as { type?: unknown } | null)?.type === 'g9k:load') (e.source as Window).postMessage({ type: 'g9k:loaded', kept: false, state: null, previous: false }, '*');
}

/** A message from the previewed frame as an inspector event, or null (wrong origin, not the SDK). */
export function previewEvent(data: unknown, origin: string, gameUrl: string, pageOrigin: string, opaque: boolean, at: number): FrameEvent | null {
    const own = gameOrigin(gameUrl, pageOrigin);
    if (!own) return null;
    const msg = parseSdkMessage(data, origin, opaque ? [own, 'null'] : [own]);
    if (!msg) return null;
    if (msg.type === 'round_start' || msg.type === 'ready') return { type: msg.type, at };
    if (msg.type === 'round_end') return msg.score === null ? { type: 'round_end', at } : { type: 'round_end', at, score: msg.score };
    if (msg.type === 'error') return { type: 'error', at, kind: msg.kind };
    return null;
}

export type PreviewCheckId = 'link' | 'sdk' | 'start' | 'end' | 'order' | 'errors';
export const PREVIEW_CHECKS: readonly PreviewCheckId[] = ['link', 'sdk', 'start', 'end', 'order', 'errors'];
export type PreviewState = 'pass' | 'fail' | 'wait';

/**
 * What the studio sees at once while it plays: the link (the server's check, a Game9K address,
 * a redirect to Game9K), whether g9k.js talks, and the rounds in the right order.
 */
export function previewChecks(url: string, pageHost: string, scan: ScanReport | null, loadMs: number | null, events: FrameEvent[]): Record<PreviewCheckId, PreviewState> {
    const rounds = inspect(url, loadMs, events);
    const badLink = !isHttpsUrl(url) || isGame9kUrl(url, pageHost ? [pageHost] : []) || Boolean(scan?.ownDomain) || (scan ? blockers(scan).length > 0 : false);
    const talked = events.length > 0;
    return {
        link: badLink ? 'fail' : scan ? 'pass' : 'wait',
        // The SDK passes once it speaks; it fails when the game is up, the scan found no g9k.js
        // (nor another portal's SDK it can stand in for) and nothing has come from the frame.
        sdk: talked ? 'pass' : loadMs !== null && scan?.rounds === 'none' ? 'fail' : 'wait',
        start: rounds.start,
        end: rounds.end,
        order: rounds.order,
        errors: events.some((e) => e.type === 'error') ? 'fail' : loadMs === null ? 'wait' : 'pass',
    };
}

/** Scale that fits a w×h viewport into the room available, never above 1. */
export function fitScale(size: readonly [number, number], room: { w: number; h: number }): number {
    return Math.max(0.1, Math.min(1, room.w / size[0], room.h / size[1]));
}
