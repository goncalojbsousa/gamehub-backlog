/**
 * Nuôi Chip · giai đoạn 1 (docs/nghiep-vu/45-nuoi-chip.md, mục 2–8): the rules of
 * Chip's mood and of the small care actions, as pure functions, plus the shape kept
 * on the device. No words here (they live in src/app/[lang]/chip/home/copy.ts), so the
 * home card can import this without the page's wording.
 *
 * Hard rules this file enforces (mục 7):
 * - Nothing gets worse with time. There is no hunger meter, no dirt, no illness, and
 *   no mood that depends on how long the player was away, except "asleep".
 * - Two days or more away: Chip has slept; the player is greeted and gets ONE small
 *   gift, the next one in a fixed list (no luck; 3 days or 30 days away give the same one gift).
 * - A care action counts once per Vietnam day; more taps only make Chip react.
 * - Care actions give no XP (quyết định 3, mục 11).
 * - Under-18 limit reached: Chip is asleep and care rests too (luật 7).
 */
import { vnDay } from '@/src/lib/player/ids';
import type { TrackEventBody } from '@/src/lib/player/types';

export const CARE_ACTIONS = ['feed', 'pet', 'sleep'] as const;
export type CareAction = (typeof CARE_ACTIONS)[number];

export const FOODS = ['chestnut', 'blueberry', 'apple'] as const;
export type Food = (typeof FOODS)[number];

export const MOODS = ['happy', 'excited', 'curious', 'full', 'craving', 'sleepy', 'asleep'] as const;
export type ChipMood = (typeof MOODS)[number];

/** Gifts Chip made while the player was away, handed out in this order, then round again. */
export const GIFTS = ['scarf', 'drawing', 'pinecone', 'lantern', 'snow-globe', 'star-map'] as const;
export type Gift = (typeof GIFTS)[number];

/** Days apart (Vietnam calendar) from which Chip has had a long sleep. */
export const AWAY_DAYS = 2;
/** Played this long today (any device the store knows): Chip gets sleepy and suggests a break. */
export const LONG_PLAY_MS = 45 * 60_000;
/** Night in Vietnam: from 21:00 to 06:00. */
export const NIGHT_FROM_HOUR = 21;
export const NIGHT_TO_HOUR = 6;
/** A daytime nap, when Chip was sleepy and was put to bed. */
export const NAP_MS = 60 * 60_000;
/** "Bạn thân của Chip" counts this many different days (not in a row). */
export const FRIEND_DAYS = 7;

export const CARE_META_PREFIX = 'chipCare:';
export const careMetaKey = (playerId: string) => `${CARE_META_PREFIX}${playerId}`;

export interface ChipCareMeta {
    v: 1;
    /** Last time a Chip page was opened (ISO). */
    lastSeenAt: string | null;
    /** Chip was put to bed at (ISO); asleep until `wakeAt`. */
    sleptAt: string | null;
    wakeAt: string | null;
    /** Care action → the Vietnam day it last counted. */
    doneOn: Partial<Record<CareAction, string>>;
    /** Food of the last meal, for Chip's line. */
    lastFood: Food | null;
    /** Different days with any care, at most FRIEND_DAYS kept. */
    careDays: string[];
    /** The next gift to hand out, an index into GIFTS that only grows. */
    giftIndex: number;
    /** Gifts received, in order (ids from GIFTS). */
    gifts: Gift[];
    /** The player chose "Ẩn Chip" on the home page. */
    hidden: boolean;
}

export const emptyCareMeta = (): ChipCareMeta => ({
    v: 1,
    lastSeenAt: null,
    sleptAt: null,
    wakeAt: null,
    doneOn: {},
    lastFood: null,
    careDays: [],
    giftIndex: 0,
    gifts: [],
    hidden: false,
});

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isIso = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const isDay = (v: unknown): v is string => typeof v === 'string' && DAY_RE.test(v);

/** Whatever was stored, as a valid record: unknown or broken parts are dropped. */
export function parseCareMeta(raw: unknown): ChipCareMeta {
    const out = emptyCareMeta();
    if (!raw || typeof raw !== 'object') return out;
    const r = raw as Record<string, unknown>;
    if (isIso(r.lastSeenAt)) out.lastSeenAt = r.lastSeenAt;
    if (isIso(r.sleptAt)) out.sleptAt = r.sleptAt;
    if (isIso(r.wakeAt)) out.wakeAt = r.wakeAt;
    if (r.doneOn && typeof r.doneOn === 'object') {
        for (const a of CARE_ACTIONS) {
            const d = (r.doneOn as Record<string, unknown>)[a];
            if (isDay(d)) out.doneOn[a] = d;
        }
    }
    if (FOODS.includes(r.lastFood as Food)) out.lastFood = r.lastFood as Food;
    if (Array.isArray(r.careDays)) out.careDays = [...new Set(r.careDays.filter(isDay))].sort().slice(-FRIEND_DAYS);
    if (Number.isInteger(r.giftIndex) && (r.giftIndex as number) >= 0) out.giftIndex = r.giftIndex as number;
    if (Array.isArray(r.gifts)) out.gifts = r.gifts.filter((g): g is Gift => GIFTS.includes(g as Gift));
    out.hidden = r.hidden === true;
    return out;
}

/** Hour of the day in Vietnam (UTC+7, no daylight saving). */
export function vnHour(now: Date): number {
    return (now.getUTCHours() + 7) % 24;
}

export function isNight(now: Date): boolean {
    const h = vnHour(now);
    return h >= NIGHT_FROM_HOUR || h < NIGHT_TO_HOUR;
}

/** Whole Vietnam calendar days from `from` to `to` (0 = same day). */
export function daysBetween(from: string, to: string): number {
    const a = Date.parse(`${from}T00:00:00Z`);
    const b = Date.parse(`${to}T00:00:00Z`);
    return Math.round((b - a) / 86_400_000);
}

/** Next 06:00 in Vietnam after `now`. */
export function nextMorning(now: Date): Date {
    const shifted = new Date(now.getTime() + 7 * 3_600_000);
    const morning = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate(), NIGHT_TO_HOUR) - 7 * 3_600_000;
    return new Date(morning > now.getTime() ? morning : morning + 86_400_000);
}

export type LimitState = 'ok' | 'warn' | 'hit';

export interface MoodInput {
    now: Date;
    meta: ChipCareMeta;
    /** Play time today on this device, from LocalDay (ms). */
    playedMsToday: number;
    /** Under-18 day limit (from the play-time guard): ok, ≤ 10 minutes left, or reached. */
    limit: LimitState;
    /** A personal best today, a stage just completed or a level up. */
    highlight: boolean;
    /** A game tried for the first time today, or a new stage started. */
    newThing: boolean;
    /** The player is on /chip/home: only there may Chip crave a chestnut. */
    onChipHome: boolean;
}

/** Chip's one mood label. The first rule that holds wins (mục 3.1). */
export function chipMood(input: MoodInput): ChipMood {
    const { now, meta } = input;
    const today = vnDay(now);
    if (input.limit === 'hit') return 'asleep';
    if (meta.wakeAt && Date.parse(meta.wakeAt) > now.getTime()) return 'asleep';
    if (isNight(now) || input.playedMsToday >= LONG_PLAY_MS || input.limit === 'warn') return 'sleepy';
    if (input.highlight) return 'excited';
    if (input.newThing) return 'curious';
    if (meta.doneOn.feed === today) return 'full';
    if (input.onChipHome) return 'craving';
    return 'happy';
}

/** The action already counted today. */
export function careDoneToday(meta: ChipCareMeta, action: CareAction, now: Date): boolean {
    return meta.doneOn[action] === vnDay(now);
}

/** Bed is allowed at night, when Chip is sleepy, or when the under-18 limit is near. */
export function canPutToBed(mood: ChipMood): boolean {
    return mood === 'sleepy';
}

/** Care may be given unless the under-18 day limit is reached (Chip is asleep then). */
export function careOpen(limit: LimitState): boolean {
    return limit !== 'hit';
}

export interface CareResult {
    meta: ChipCareMeta;
    /** False when the action had already counted today: Chip still reacts, nothing is recorded. */
    counted: boolean;
}

/** Apply one care action. Pure: the caller stores `meta` and, if counted, records the event. */
export function applyCare(meta: ChipCareMeta, action: CareAction, now: Date, food?: Food): CareResult {
    const today = vnDay(now);
    const next: ChipCareMeta = { ...meta, doneOn: { ...meta.doneOn }, careDays: [...meta.careDays] };
    if (action === 'feed' && food) next.lastFood = food;
    if (action === 'sleep') {
        next.sleptAt = now.toISOString();
        next.wakeAt = (isNight(now) ? nextMorning(now) : new Date(now.getTime() + NAP_MS)).toISOString();
    }
    if (meta.doneOn[action] === today) return { meta: next, counted: false };
    next.doneOn[action] = today;
    if (!next.careDays.includes(today)) next.careDays = [...next.careDays, today].sort().slice(-FRIEND_DAYS);
    return { meta: next, counted: true };
}

export interface Welcome {
    /** Days since the last visit (≥ AWAY_DAYS). Never shown to the player (mục 3.2). */
    away: number;
    gift: Gift;
}

/**
 * A visit to a Chip page: remembers the time and, after two days or more away,
 * greets the player with the next gift of the fixed list. The first visit ever
 * has no greeting (nothing was missed).
 */
export function visit(meta: ChipCareMeta, now: Date): { meta: ChipCareMeta; welcome: Welcome | null } {
    const next: ChipCareMeta = { ...meta, lastSeenAt: now.toISOString() };
    if (!meta.lastSeenAt) return { meta: next, welcome: null };
    const away = daysBetween(vnDay(new Date(meta.lastSeenAt)), vnDay(now));
    if (away < AWAY_DAYS) return { meta: next, welcome: null };
    const gift = GIFTS[meta.giftIndex % GIFTS.length];
    next.giftIndex = meta.giftIndex + 1;
    next.gifts = [...meta.gifts, gift];
    // A long sleep is over: Chip is awake to say hello.
    next.sleptAt = null;
    next.wakeAt = null;
    return { meta: next, welcome: { away, gift } };
}

/** "Bạn thân của Chip": care given on FRIEND_DAYS different days. */
export function isChipFriend(meta: ChipCareMeta): boolean {
    return meta.careDays.length >= FRIEND_DAYS;
}

export const GROWTH = ['baby', 'kid', 'grown', 'navigator'] as const;
export type Growth = (typeof GROWTH)[number];

/**
 * Chip grows with the Journey and never shrinks (mục 4): stages 1–2 baby, 3–5 kid,
 * 6–9 grown, the season done navigator. `stage` is the current stage, or null when
 * all ten are done.
 */
export function growthFor(stage: number | null): Growth {
    if (stage === null) return 'navigator';
    if (stage >= 6) return 'grown';
    if (stage >= 3) return 'kid';
    return 'baby';
}

/** First stage of the next growth step, for "Chip nhỏ ở chặng 3"; null at the top. */
export function nextGrowthStage(growth: Growth): number | null {
    return growth === 'baby' ? 3 : growth === 'kid' ? 6 : growth === 'grown' ? 11 : null;
}

/** One trick per rank (9 ranks): level 1 knows 1 trick, level 9 all nine. */
export const TRICK_COUNT = 9;
export function tricksKnown(level: number | null | undefined): number {
    const n = Math.floor(level ?? 1);
    return Math.min(TRICK_COUNT, Math.max(1, n));
}

/** The picture of Chip for a mood (files in public/brand/chip-fox/). */
export const POSE_FOR_MOOD: Record<ChipMood, string> = {
    happy: 'chip-wave',
    excited: 'chip-cheer',
    curious: 'chip-think',
    full: 'chip-cheer',
    craving: 'chip-point',
    sleepy: 'chip-sleep',
    asleep: 'chip-sleep',
};
export const poseSrc = (pose: string) => `/brand/chip-fox/${pose}.svg`;

/** The outbox event of a counted care action (no XP: the server only stores it). */
export const CARE_EVENT = 'chip_care';
export function careEvent(action: CareAction, food?: Food): TrackEventBody {
    const props: Record<string, string> = { action };
    if (food && action === 'feed') props.food = food;
    return { kind: 'track', name: CARE_EVENT, props };
}

/** Minutes left before the under-18 day limit at which Chip gets sleepy (same as the play page's warning). */
export const LIMIT_WARN_MS = 10 * 60_000;

/** Under-18 day limit state from today's play time; adults and guests are always 'ok'. */
export function limitState(minor: boolean, dayMs: number, dayLimitMs: number): LimitState {
    if (!minor) return 'ok';
    const left = dayLimitMs - dayMs;
    if (left <= 0) return 'hit';
    return left <= LIMIT_WARN_MS ? 'warn' : 'ok';
}

/**
 * Cầu tâm trạng sang chip-kit (public/g/chip-kit.js, đợt 2): the page writes Chip's mood to
 * localStorage under this key (same origin as the game frames); the kit reads it on the end
 * screen and, when Chip is sleepy, adds one line suggesting a break. Only the mood label and
 * the time go there: nothing about the player.
 */
export const MOOD_BRIDGE_KEY = 'g9kc_mood';
/** The kit ignores a mood older than this. */
export const MOOD_BRIDGE_MAX_AGE_MS = 3 * 60 * 60_000;
export function moodBridgeValue(mood: ChipMood, now: Date): string {
    return JSON.stringify({ m: mood, at: now.getTime() });
}
