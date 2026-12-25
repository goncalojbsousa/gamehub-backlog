'use client';

/**
 * Sổ tay hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.1), on the station page once the starter
 * kit has brought it: one line for each first time, newest first. A book to look back in: no count
 * to fill, no dot, nothing to press.
 */

import dynamic from 'next/dynamic';
import { optional } from '@/src/lib/perf/optional';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useGarageCopy } from '@/src/app/[lang]/chip/garage/copy';
import { gameTitle } from '@/src/data/playcombo';
import { vnDay } from '@/src/lib/player/ids';
import type { FirstLine } from '@/src/lib/chip/firsts';
import type { TranslationKey } from '@/src/constants/translations';
import type { PaintBook } from '@/src/lib/chip-items/paint';
import { ItemArt } from '@/src/components/chip-paint/item-art';
import { useChipAskCopy } from './copy';
import type { JourneyPayload } from '@/src/components/journey/hub/model';
import { STAGE_IDS } from '@/src/lib/journey/stages';
import { fetchLogbook, type LogbookData } from './use-firsts';

// The printed page loads when it is opened.
const JourneyNews = dynamic(() => optional(import('./journey-news').then((m) => m.JourneyNews)), { ssr: false });

/** Lines shown before the book is opened further. */
const FIRST_PAGE = 6;

/** `paint`: the player's colours, so the book on the page looks like the one on the shelf (doc 139). */
export function Logbook({ journey, paint }: { journey: JourneyPayload | null; paint: PaintBook }) {
    const c = useChipAskCopy();
    const g = useGarageCopy();
    const { t, locale } = useLanguage();
    const identity = useOptionalPlayer()?.identity ?? null;
    const [book, setBook] = useState<LogbookData | null>(null);
    const [reading, setReading] = useState<number | null>(null);

    useEffect(() => {
        if (!identity) return;
        let live = true;
        void fetchLogbook(identity, true).then((b) => live && setBook(b));
        return () => {
            live = false;
        };
    }, [identity]);

    if (!book) return null; // still asking, or not readable now: the book just stays shut
    const day = (at: string) => new Date(`${vnDay(new Date(at))}T00:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
    const lineOf = (l: FirstLine) => (l.kind === 'game' ? c.log.game : c.log.skill).replace('{name}', t((l.kind === 'game' ? `play.category.${l.id}` : `skill.${l.id}`) as TranslationKey));
    const page = book.news.find((n) => n.stage === reading);
    const row = (l: FirstLine) => (
        <li key={`${l.kind}:${l.id}`} className="border-b border-dashed border-border_detail py-2 last:border-0">
            <p className="font-semibold text-color_text">
                {lineOf(l)}
            </p>
            <p className="text-sm text-color_text_sec">
                {gameTitle({ id: l.gameSlug, title: l.title }, t)} · {day(l.at)}
            </p>
        </li>
    );
    const newest = [...book.firsts].reverse();
    return (
        <section aria-labelledby="logbook-title" data-testid="logbook" className="rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex items-center gap-3">
                <ItemArt src="/brand/chip-items/shelf-logbook-icon.svg" book={paint} width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 shrink-0" />
                <div className="min-w-0">
                    <h2 id="logbook-title" className="text-lg font-bold text-color_text">
                        {g.items['shelf-logbook']?.name}
                    </h2>
                    <p className="text-sm text-color_text_sec">{newest.length ? c.log.lead : c.log.empty}</p>
                </div>
            </div>
            {book.news.length ? (
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {[...book.news].reverse().map((n) => (
                        <li key={n.stage}>
                            <button
                                type="button"
                                onClick={() => setReading(n.stage)}
                                className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-border_detail bg-background px-3 py-2 text-start hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                            >
                                <span aria-hidden className="text-2xl">
                                    📰
                                </span>
                                <span className="min-w-0">
                                    <span className="block font-semibold text-color_text">
                                        {c.news.paper} · {t(`j4.stage.${STAGE_IDS[n.stage - 1]}` as TranslationKey)}
                                    </span>
                                    <span className="block text-sm text-color_accent">{c.news.read} ›</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
            {newest.length ? <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">{newest.slice(0, FIRST_PAGE).map(row)}</ul> : null}
            {newest.length > FIRST_PAGE ? (
                <details className="group">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-color_accent [&::-webkit-details-marker]:hidden">
                        <span aria-hidden className="transition-transform group-open:rotate-90">
                            ▸
                        </span>
                        + {newest.length - FIRST_PAGE}
                    </summary>
                    <ul className="grid gap-x-6 sm:grid-cols-2">{newest.slice(FIRST_PAGE).map(row)}</ul>
                </details>
            ) : null}
            {page && journey ? <JourneyNews page={page} journey={journey} day={day} lineOf={lineOf} onClose={() => setReading(null)} /> : null}
        </section>
    );
}
