'use client';

/**
 * A1–A5 on a group page: where the group's ship really is (the body of its stage, AU, heliocentric
 * J2000, never random), today's "Hành tinh của bạn vào cuộc" when it applies, the next astronomy
 * appointments with the days and hours left, and what the group earned (decorations on its Earth). No rank.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { shipPlace } from '@/src/lib/journey/ship-position';
import { needsEyeCare } from '@/src/lib/astro/eclipses';
import type { AstroGroupView } from '@/src/lib/astro/server';
import { PlaceChips } from '@/src/components/group/planet-bits';
import { Countdown, whenText } from './countdown';
import { EVENT_ICON, bodyLabel, eventTitle } from './labels';

export function AstroGroupCard({ groupId, current, known }: { groupId: string; current: number | null; known: boolean }) {
    const { t, locale } = useLanguage();
    const [data, setData] = useState<AstroGroupView | null>(null);
    const [placeAt, setPlaceAt] = useState<Date | null>(null);

    useEffect(() => {
        setPlaceAt(new Date());
        let live = true;
        fetch(`/api/astro/group/${groupId}`, { cache: 'no-store', credentials: 'same-origin' })
            .then(async (r) => (r.ok && live ? setData((await r.json()) as AstroGroupView) : null))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [groupId]);

    const place = useMemo(() => (known && placeAt ? shipPlace(current, placeAt) : null), [known, current, placeAt]);
    const boost = data?.boostToday ? data.events.find((e) => e.id === data.boostToday!.eventId) : null;
    const next = (data?.events ?? []).slice(0, 2);

    return (
        <section aria-labelledby="astro-group" className="rounded-2xl border border-amber-400/50 bg-amber-500/5 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="astro-group" className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                    <span aria-hidden>🔭 </span>
                    {t('astro.title')}
                </h2>
                <Link href="/events#astro" className="inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">
                    {t('astro.calendar')} ›
                </Link>
            </div>
            {place ? (
                <div className="mt-1">
                    <p className="text-sm text-color_text">{t('astro.place', { body: bodyLabel(t, place.body) })}</p>
                    <PlaceChips place={place} className="mt-1" />
                </div>
            ) : null}
            {data?.boostToday ? (
                <p className="mt-3 rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-stone-900">
                    ⚡ {t('astro.boostToday', { factor: data.boostToday.factor, event: boost ? eventTitle(t, boost) : '' })}
                </p>
            ) : null}
            {next.length ? (
                <ul className="mt-3 space-y-2">
                    {next.map((e) => (
                        <li key={e.id}>
                            <Link href={`/events/sky/${e.id}`} className="flex min-h-11 items-center gap-3 rounded-xl bg-color_sec px-3 py-2 hover:bg-color_hover">
                                <span aria-hidden className="text-xl">{EVENT_ICON[e.kind] ?? '✨'}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-color_text">{eventTitle(t, e)}</span>
                                    <span className="block text-xs text-color_text_sec">{whenText(e, locale)}</span>
                                    {needsEyeCare(e) ? <span className="mt-1 block text-xs text-color_text">{t('astro.eyes.short')}</span> : null}
                                </span>
                                {e.week ? null : <Countdown at={e.at} className="max-w-[45%] flex-none text-end text-sm font-bold text-color_text" />}
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : data ? (
                <p className="mt-2 text-sm text-color_text_sec">{t('astro.noneSoon')}</p>
            ) : (
                <div className="mt-3 h-16 animate-pulse rounded-xl bg-color_hover" aria-busy="true" />
            )}
            {data && (data.moments > 0 || data.rightGuesses > 0) ? (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label={t('astro.decor')}>
                    {data.rightGuesses > 0 ? <li className="rounded-full border border-amber-400/60 px-3 py-1 text-xs text-color_text">🔭 {t('astro.decor.telescope', { n: data.rightGuesses })}</li> : null}
                    {data.moments > 0 ? <li className="rounded-full border border-amber-400/60 px-3 py-1 text-xs text-color_text">🌠 {t('astro.decor.meteor', { n: data.moments })}</li> : null}
                </ul>
            ) : null}
        </section>
    );
}
