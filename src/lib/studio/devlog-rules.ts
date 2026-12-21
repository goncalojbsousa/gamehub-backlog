/**
 * G7 · Devlog: a short note a studio writes to the players of its game
 * (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md). Plain text, no links, no
 * contact details, no advertising, no gambling or crypto; reviewed by Game9K
 * like a game's description before players see it. Pure and client-safe, so
 * the editor shows the same problems the server refuses.
 *
 * Release notes of each build belong to G1 (updating a live game): when that
 * lands, its notes can join the same list on the game page with `kind: 'release'`.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';

export const DEVLOG_MIN = 10;
export const DEVLOG_MAX = 500;
export const DEVLOG_MAX_LINES = 6;
/** Notes one game may send for review in 30 days (published, waiting or refused). */
export const DEVLOG_PER_30_DAYS = 4;
/** Notes shown on the game page, newest first. */
export const DEVLOG_SHOWN = 3;

export const DEVLOG_STATUSES = ['PENDING', 'PUBLISHED', 'REJECTED', 'HIDDEN'] as const;
export type DevlogStatus = (typeof DEVLOG_STATUSES)[number];
export const DEVLOG_ACTIONS = ['publish', 'reject', 'hide'] as const;
export type DevlogAction = (typeof DEVLOG_ACTIONS)[number];

export type DevlogProblem = 'length' | 'lines' | 'link' | 'contact' | 'ads' | 'banned';

const fold = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();

const LINK = /(https?:|www\.|\b[a-z0-9-]+(\.|\s*\[dot\]\s*|\s*\(dot\)\s*)(com|net|org|vn|io|gg|me|app|xyz|ly|co|info|link|site|online|store|shop|top|dev|page|games?|tv|to)\b)/i;
const CONTACT = [
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
    // A phone number: 9–11 digits, spaces, dots and dashes allowed between them.
    /(\+?\d[\s.-]?){9,11}/,
    /\b(zalo|telegram|whatsapp|discord|messenger|inbox|dm|hotline)\b/i,
    /@[a-z0-9_]{3,}/i,
];
/** Words that sell or point elsewhere; matched on text without accents, as whole phrases. */
const ADS = [
    'giam gia', 'khuyen mai', 'mua ngay', 'dat hang', 'tai app', 'tai ung dung', 'nap the', 'nap tien', 'ma giam', 'voucher', 'coupon', 'flash sale', 'sale off',
    'theo doi kenh', 'dang ky kenh', 'like va share', 'like share', 'ung ho chung toi tai', 'donate', 'tai tro boi', 'quang cao',
    'discount', 'promo code', 'buy now', 'download our', 'subscribe', 'follow us', 'sponsored', 'patreon', 'ko-fi', 'kofi',
];
/** Gambling, crypto and the like: never on Game9K (docs/quy-tac/02). */
const BANNED = [
    'casino', 'ca cuoc', 'dat cuoc', 'nha cai', 'betting', 'poker', 'jackpot', 'xo so', 'lo de', 'tai xiu', 'xoc dia', 'baccarat', 'gamble', 'gambling', 'lottery',
    'crypto', 'bitcoin', 'nft', 'blockchain', 'web3', 'airdrop', 'play to earn', 'p2e', 'tien ao',
];

const hasPhrase = (folded: string, words: readonly string[]) => {
    const t = ` ${folded.replace(/[^a-z0-9]+/g, ' ')} `;
    return words.some((w) => t.includes(` ${w} `));
};

/** Text tidied as it is stored: trimmed, lines trimmed, at most one empty line in a row. */
export function cleanDevlog(body: string): string {
    return body
        .replace(/\r\n?/g, '\n')
        .split('\n')
        .map((l) => l.replace(/[ \t]+/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

/** What keeps a note from being sent; empty when it may go to review. */
export function devlogProblems(raw: string): DevlogProblem[] {
    const body = cleanDevlog(raw);
    const folded = fold(body);
    const out: DevlogProblem[] = [];
    if (body.length < DEVLOG_MIN || body.length > DEVLOG_MAX) out.push('length');
    if (body.split('\n').length > DEVLOG_MAX_LINES) out.push('lines');
    if (LINK.test(folded)) out.push('link');
    if (CONTACT.some((r) => r.test(folded))) out.push('contact');
    if (hasPhrase(folded, ADS)) out.push('ads');
    if (hasPhrase(folded, BANNED)) out.push('banned');
    return out;
}

export const devlogSchema = z.object({ body: z.string().max(DEVLOG_MAX * 2) }).strict();
export const devlogReviewSchema = z.object({ action: z.enum(DEVLOG_ACTIONS), note: z.string().trim().max(300).optional() }).strict();

/** Admin step → the status it leads to, from the status it must be in. */
export const DEVLOG_NEXT: Record<DevlogAction, { from: DevlogStatus; to: DevlogStatus }> = {
    publish: { from: 'PENDING', to: 'PUBLISHED' },
    reject: { from: 'PENDING', to: 'REJECTED' },
    hide: { from: 'PUBLISHED', to: 'HIDDEN' },
};

export interface DevlogEntry {
    id: string;
    body: string;
    status: DevlogStatus;
    /** Only for a refused note, so the studio knows why. */
    reviewNote: string | null;
    createdAt: string;
    publishedAt: string | null;
}

/** What players see: the text and the day it went up. Nothing about who wrote it. */
export interface PublicDevlog {
    id: string;
    body: string;
    publishedAt: string;
}
