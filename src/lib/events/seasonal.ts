/**
 * C5 · Seasonal events. Pure rules, safe on the client: dates, scoring,
 * badge threshold, and how each event looks (colours, emoji, copy keys).
 *
 * An event reuses B3: each of its days has a DailyChallenge row (scheduled by
 * a migration), and completion is PlayerDay.challengeDoneAt. No prizes, no
 * paid entry, no betting: points only rank friends inside a friend group.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md C5.
 */

import type { TranslationKey } from '@/src/constants/translations';

export type SeasonalBadgeId = 'christmas2026' | 'tet2027';

/** The look of the whole portal while an event is near: snow and fir trees, or peach blossom and lanterns. */
export type Season = 'christmas' | 'tet';

export interface SeasonalEvent {
    slug: string;
    /** First and last event day, Vietnam time, inclusive. */
    start: string;
    end: string;
    /** The home banner announces the event this many days before it starts. */
    announceDays: number;
    /** Completed challenge days needed for the badge. */
    badgeDays: number;
    pointsPerChallenge: number;
    pointsPerRound: number;
    /** Round points per day are capped, so the board rewards showing up, not grinding. */
    roundPointsCap: number;
    badge: SeasonalBadgeId;
    season: Season;
    /**
     * Festive games from the selected catalogue (src/data/selection.json), shown
     * as the season row on the home page. Only selected games open on /play.
     */
    picks: readonly string[];
    /**
     * S11 · The season's headline game: a large tile on the home page, at the
     * top of /events and on the event page, from the announcement to the last
     * day. Its id is also first in `picks`.
     */
    featured?: SeasonFeature;
    emoji: string;
    /** Tailwind classes: page header background, header kicker and subtitle text. */
    theme: { header: string; kicker: string; subtitle: string };
    copy: {
        title: TranslationKey;
        subtitle: TranslationKey;
        badgeProgress: TranslationKey;
        badgeEarned: TranslationKey;
    };
    /** Page metadata, in Vietnamese: link crawlers send no language. */
    meta: { title: string; description: string };
}

export interface SeasonFeature {
    /** A game id from src/data/own-games.ts or the selection. */
    id: string;
    /** Wide covers on this site (16:9), small and large. */
    cover: { small: string; large: string };
    /** Whether the game has a "play with friends" room (`/play/<id>?room=new`). */
    coop: boolean;
}

const POINTS = { pointsPerChallenge: 100, pointsPerRound: 10, roundPointsCap: 50 } as const;

export const CHRISTMAS_2026: SeasonalEvent = {
    slug: 'christmas-2026',
    start: '2026-12-18',
    end: '2026-12-31',
    announceDays: 7,
    badgeDays: 10,
    ...POINTS,
    badge: 'christmas2026',
    season: 'christmas',
    picks: ['g9k-xe-ui-tuyet', 'g9k-dau-phao-tuyet', 'jewel-christmas-mania', 'mr-santa-run-2', 'bff-christmas-cookie-challeng', 'block-ice-puzzle', 'ski-king-2022', 'hockey-hero', 'super-candy-jewels', 'cut-the-rope'],
    featured: {
        id: 'g9k-xe-ui-tuyet',
        cover: { small: '/g/covers/snow-plow-wide-640.webp', large: '/g/covers/snow-plow-wide-1200.webp' },
        // S11 phần B: phòng tối đa 4 người qua Supabase Realtime (public/g/snow-plow-net.js).
        coop: true,
    },
    emoji: '🎄',
    theme: {
        header: 'bg-gradient-to-br from-emerald-800 via-emerald-900 to-red-900',
        kicker: 'text-emerald-200',
        subtitle: 'text-emerald-50',
    },
    copy: {
        title: 'event.xmas.title',
        subtitle: 'event.xmas.subtitle',
        badgeProgress: 'event.badgeProgress',
        badgeEarned: 'event.badgeEarned',
    },
    meta: {
        title: 'Mùa Giáng Sinh 2026 — Game9K',
        description: '14 ngày, mỗi ngày một game tuyển chọn, từ 18/12 đến 31/12/2026. Chơi cùng nhóm bạn, nhận huy hiệu Mùa Giáng Sinh 2026.',
    },
};

/**
 * Tết Đinh Mùi 2027: from 23 tháng Chạp (Ông Công Ông Táo, 30/01/2027) to
 * mùng 7 (12/02/2027). Mùng 1 is 06/02/2027; tháng Chạp has 29 days, so
 * giao thừa falls on the night of 05/02.
 */
export const TET_2027: SeasonalEvent = {
    slug: 'lunar-new-year-2027',
    start: '2027-01-30',
    end: '2027-02-12',
    announceDays: 7,
    badgeDays: 10,
    ...POINTS,
    badge: 'tet2027',
    season: 'tet',
    picks: ['cute-little-dragon-creator', 'orange-ranch', 'super-watermelon', 'fruit-flip', 'ludo-legend', 'gobang', 'snakes-and-ladders', 'checkers-legend'],
    emoji: '🌸',
    theme: {
        header: 'bg-gradient-to-br from-red-700 via-red-800 to-amber-700',
        kicker: 'text-amber-200',
        subtitle: 'text-amber-50',
    },
    copy: {
        title: 'event.tet.title',
        subtitle: 'event.tet.subtitle',
        badgeProgress: 'event.tet.badgeProgress',
        badgeEarned: 'event.tet.badgeEarned',
    },
    meta: {
        title: 'Tết Đinh Mùi 2027 — Game9K',
        description: '14 ngày vui Tết, từ 23 tháng Chạp đến mùng 7 (30/01–12/02/2027): mỗi ngày một game. Chơi cùng nhóm bạn, nhận huy hiệu Tết 2027.',
    },
};

/** Every seasonal event, oldest first. */
export const SEASONAL_EVENTS: readonly SeasonalEvent[] = [CHRISTMAS_2026, TET_2027];

export function findSeasonalEvent(slug: string): SeasonalEvent | null {
    return SEASONAL_EVENTS.find((e) => e.slug === slug) ?? null;
}

export type EventPhase = 'upcoming' | 'live' | 'ended';

function dayNumber(day: string): number {
    return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
}

function addDays(day: string, n: number): string {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}

/** Every event day, oldest first. */
export function eventDays(event: SeasonalEvent): string[] {
    const count = dayNumber(event.end) - dayNumber(event.start) + 1;
    return Array.from({ length: count }, (_, i) => addDays(event.start, i));
}

export function eventPhase(today: string, event: SeasonalEvent): EventPhase {
    if (today < event.start) return 'upcoming';
    if (today > event.end) return 'ended';
    return 'live';
}

/** Whether the home banner shows: from the announcement until the last day. */
export function bannerVisible(today: string, event: SeasonalEvent): boolean {
    return today >= addDays(event.start, -event.announceDays) && today <= event.end;
}

/** The event the home banner shows today, if any (windows do not overlap). */
export function bannerEvent(today: string): SeasonalEvent | null {
    return SEASONAL_EVENTS.find((e) => bannerVisible(today, e)) ?? null;
}

/** The headline game the site shows today, with its event: only while that event's banner shows. */
export function seasonFeature(today: string): { event: SeasonalEvent; feature: SeasonFeature } | null {
    const event = bannerEvent(today);
    return event?.featured ? { event, feature: event.featured } : null;
}

/** Days until the event starts (0 once it has started). */
export function daysUntilStart(today: string, event: SeasonalEvent): number {
    return Math.max(0, dayNumber(event.start) - dayNumber(today));
}

export interface EventDayResult {
    day: string;
    rounds: number;
    challengeDone: boolean;
}

/** Points for one day: 100 for the challenge, 10 per round up to 50. */
export function dayPoints(result: EventDayResult, event: SeasonalEvent): number {
    const rounds = Math.min(Math.max(0, result.rounds) * event.pointsPerRound, event.roundPointsCap);
    return (result.challengeDone ? event.pointsPerChallenge : 0) + rounds;
}

export interface EventScore {
    points: number;
    daysDone: number;
    badge: boolean;
}

/** Total over the event window; days outside it are ignored. */
export function eventScore(results: EventDayResult[], event: SeasonalEvent): EventScore {
    let points = 0;
    let daysDone = 0;
    for (const r of results) {
        if (r.day < event.start || r.day > event.end) continue;
        points += dayPoints(r, event);
        if (r.challengeDone) daysDone += 1;
    }
    return { points, daysDone, badge: daysDone >= event.badgeDays };
}

/** Vietnam is UTC+7 all year. */
const VN_OFFSET_MS = 7 * 3_600_000;

/** The next Vietnam midnight after `now`: when the next event day (and its game) opens. */
export function nextVnMidnight(now: Date): Date {
    const day = 86_400_000;
    return new Date(Math.floor((now.getTime() + VN_OFFSET_MS) / day + 1) * day - VN_OFFSET_MS);
}

/** Midnight (Vietnam) at the start of a calendar day. */
export function vnDayStart(day: string): Date {
    return new Date(Date.parse(`${day}T00:00:00Z`) - VN_OFFSET_MS);
}

/** Split a duration into days, hours, minutes and seconds (never negative). */
export function splitDuration(ms: number): { d: number; h: number; m: number; s: number } {
    const total = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(total / 86_400), h: Math.floor((total % 86_400) / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}

/** "HH:MM:SS" for the hours, minutes and seconds of a duration (days left out). */
export function clockText(ms: number): string {
    const { h, m, s } = splitDuration(ms);
    return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

/**
 * The events page's order: live events first (the one ending soonest on top),
 * then upcoming ones (the nearest first), then ended ones (the latest first).
 * The first entry is the one the page puts in the spotlight.
 */
export function orderEvents(today: string, events: readonly SeasonalEvent[] = SEASONAL_EVENTS): SeasonalEvent[] {
    const rank = { live: 0, upcoming: 1, ended: 2 } as const;
    return [...events].sort((a, b) => {
        const pa = eventPhase(today, a);
        const pb = eventPhase(today, b);
        if (pa !== pb) return rank[pa] - rank[pb];
        if (pa === 'live') return a.end.localeCompare(b.end);
        if (pa === 'upcoming') return a.start.localeCompare(b.start);
        return b.end.localeCompare(a.end);
    });
}
