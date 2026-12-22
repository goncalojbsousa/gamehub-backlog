'use client';

/**
 * Sổ tay hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.1), on the station page once the starter
 * kit has brought it: one line for each first time, newest first. A book to look back in: no count
 * to fill, no dot, nothing to press.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useGarageCopy } from '@/src/app/[lang]/chip/garage/copy';
import { gameTitle } from '@/src/data/playcombo';
import { vnDay } from '@/src/lib/player/ids';
import type { FirstLine } from '@/src/lib/chip/firsts';
import type { TranslationKey } from '@/src/constants/translations';
import { useChipAskCopy } from './copy';
import { fetchFirsts } from './use-firsts';

/** Lines shown before the book is opened further. */
const FIRST_PAGE = 6;

export function Logbook() {
    const c = useChipAskCopy();
    const g = useGarageCopy();
    const { t, locale } = useLanguage();
    const identity = useOptionalPlayer()?.identity ?? null;
    const [lines, setLines] = useState<FirstLine[] | null>(null);

    useEffect(() => {
        if (!identity) return;
        let live = true;
        void fetchFirsts(identity).then((l) => live && setLines(l));
        return () => {
            live = false;
        };
    }, [identity]);

    if (!lines) return null; // still asking, or not readable now: the book just stays shut
    const day = (at: string) => new Date(`${vnDay(new Date(at))}T00:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
    const row = (l: FirstLine) => (
        <li key={`${l.kind}:${l.id}`} className="border-b border-dashed border-border_detail py-2 last:border-0">
            <p className="font-semibold text-color_text">
                {(l.kind === 'game' ? c.log.game : c.log.skill).replace('{name}', t((l.kind === 'game' ? `play.category.${l.id}` : `skill.${l.id}`) as TranslationKey))}
            </p>
            <p className="text-sm text-color_text_sec">
                {gameTitle({ id: l.gameSlug, title: l.title }, t)} · {day(l.at)}
            </p>
        </li>
    );
    const newest = [...lines].reverse();
    return (
        <section aria-labelledby="logbook-title" data-testid="logbook" className="rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                <img src="/brand/chip-items/shelf-logbook-icon.svg" alt="" width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 shrink-0" />
                <div className="min-w-0">
                    <h2 id="logbook-title" className="text-lg font-bold text-color_text">
                        {g.items['shelf-logbook']?.name}
                    </h2>
                    <p className="text-sm text-color_text_sec">{newest.length ? c.log.lead : c.log.empty}</p>
                </div>
            </div>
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
        </section>
    );
}
