/**
 * "Bốn tín hiệu" · the sky moments that go with the chapters. Never invented: each moment is
 * worked out by src/lib/astro (computeEvents, the same code as "Hẹn giờ thiên văn") or taken from a
 * named source. All of them are optional: finishing a chapter never needs anyone to be awake at a
 * given minute. Pure; the page computes it on the server and sends the result.
 */

import { computeEvents, type AstroEvent } from '@/src/lib/astro/events';
import { CAMPAIGN_END, CAMPAIGN_START, vnMidnight, type ChapterNo } from './campaign';

export interface SkyMoment {
    id: string;
    chapter: ChapterNo | 0;
    /** An astronomy appointment of src/lib/astro: it has its own page and "Tôi đã ở đó" badge. */
    astroId: string | null;
    kind: 'solstice' | 'perihelion' | 'meteors' | 'eclipse';
    /** Exact moment (ISO), or null when only a range of days is known. */
    at: string | null;
    /** Days shown when there is no exact moment ("khoảng 3–4/1"). */
    days?: { from: string; to: string };
    /** ± minutes the page shows next to the time (from src/lib/astro's tests). */
    errorMin: number | null;
    source: string;
}

const pick = (list: readonly AstroEvent[], kind: AstroEvent['kind'], from: string, to: string) =>
    list.find((e) => e.kind === kind && Date.parse(e.at) >= vnMidnight(from) && Date.parse(e.at) < vnMidnight(to));

/** The campaign's sky moments, and the next signal (Tết), in time order. */
export function skyMoments(): SkyMoment[] {
    const list = computeEvents(new Date(vnMidnight(CAMPAIGN_START)), new Date(vnMidnight('2027-02-08')));
    const out: SkyMoment[] = [];
    const solstice = pick(list, 'december-solstice', '2026-12-21', '2026-12-23');
    if (solstice) out.push({ id: 'solstice', chapter: 1, astroId: solstice.id, kind: 'solstice', at: solstice.at, errorMin: solstice.errorMin, source: 'src/lib/astro (JPL), USNO' });
    const perihelion = pick(list, 'perihelion', '2027-01-01', '2027-01-05');
    if (perihelion) out.push({ id: 'perihelion', chapter: 2, astroId: perihelion.id, kind: 'perihelion', at: perihelion.at, errorMin: perihelion.errorMin, source: 'src/lib/astro (JPL)' });
    // Quadrantids: the peak is short and its hour changes from year to year; the IMO calendar gives
    // the night of 3–4 January. Not computed, so only the days are shown.
    out.push({ id: 'quadrantids', chapter: 2, astroId: null, kind: 'meteors', at: null, days: { from: '2027-01-03', to: '2027-01-04' }, errorMin: null, source: 'IMO Meteor Shower Calendar' });
    const tet = pick(list, 'eclipse-solar-annular', '2027-02-06', '2027-02-07');
    if (tet) out.push({ id: 'tet-eclipse', chapter: 0, astroId: tet.id, kind: 'eclipse', at: tet.at, errorMin: tet.errorMin, source: 'NASA GSFC (F. Espenak)' });
    return out;
}

/** The moments that belong to the campaign (not the Tết teaser). */
export const campaignMoments = (all: readonly SkyMoment[]) => all.filter((m) => m.chapter !== 0 && (!m.at || m.at <= `${CAMPAIGN_END}T23:59:59+07:00`));
