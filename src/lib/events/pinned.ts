/**
 * The one thing on now that the main menu pins (owner 22/12/2026): "Game Jam Giáng Sinh · Đang mở".
 * Pure dates, safe on the client. No countdown and no red dot: the pin only says what is on.
 *
 * What started last wins (the jam that opens on 23/12 over the season that began on 18/12); when a
 * season and its jam start on the same day, the season wins (Tết, 30/01/2027). Between a jam's
 * deadline and its first play day nothing can be done there, so it is not pinned.
 */
import type { TranslationKey } from '@/src/constants/translations';
import { SEASONAL_EVENTS, eventPhase } from './seasonal';
import { JAMS, jamPath, jamPhase, vnDayOf } from '@/src/lib/jams/rules';

/** The instant a Vietnam calendar day begins. */
const dayStart = (day: string): number => Date.parse(`${day}T00:00:00+07:00`);

/** Short names for the menu; an event without one uses its full title. */
const SHORT: Partial<Record<string, TranslationKey>> = {
    '/jams/christmas-2026': 'nav.pin.jamChristmas',
    '/jams/lunar-new-year-2027': 'nav.pin.jamTet',
    '/events/christmas-2026': 'nav.pin.christmas',
    '/events/lunar-new-year-2027': 'nav.pin.tet',
};

export interface PinnedEvent {
    href: string;
    emoji: string;
    name: TranslationKey;
    status: 'nav.pin.open' | 'nav.pin.play' | 'nav.pin.live';
}

export function pinnedEvent(now: Date): PinnedEvent | null {
    const today = vnDayOf(now);
    const on: Array<PinnedEvent & { since: number }> = [];
    // Seasons first: the sort below is stable, so on a tie the season stays ahead of its jam.
    for (const e of SEASONAL_EVENTS) {
        if (eventPhase(today, e) !== 'live') continue;
        const href = `/events/${e.slug}`;
        on.push({ href, emoji: e.emoji, name: SHORT[href] ?? e.copy.title, status: 'nav.pin.live', since: dayStart(e.start) });
    }
    for (const j of JAMS) {
        const phase = jamPhase(now, j, false);
        if (phase !== 'open' && phase !== 'play') continue;
        const href = jamPath(j);
        const since = phase === 'open' ? Date.parse(j.opensAt) : dayStart(j.playStartsOn);
        on.push({ href, emoji: j.emoji, name: SHORT[href] ?? j.copy.name, status: phase === 'open' ? 'nav.pin.open' : 'nav.pin.play', since });
    }
    const top = on.sort((a, b) => b.since - a.since)[0];
    return top ? { href: top.href, emoji: top.emoji, name: top.name, status: top.status } : null;
}
