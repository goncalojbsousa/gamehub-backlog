'use client';

/**
 * /events: every seasonal event, the one that matters now in the spotlight.
 *
 * The live event (or, between events, the nearest one to come) opens the page
 * in full: scene, today's challenge, countdown, badge steps and its festive
 * games. Below, every event as one line of a list, live and upcoming first,
 * so a player sees what is on now and what is coming next.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { PlayComboGame } from '@/src/data/playcombo';
import { eventDays, eventPhase, orderEvents, seasonFeature, type EventPhase, type SeasonalEvent } from '@/src/lib/events/seasonal';
import { SeasonFeatureCard } from '@/src/components/season/season-feature';
import { SeasonScene } from '@/src/components/season/season-scene';
import { EventShowcase } from '@/src/components/season/season-hero';
import { useToday } from '@/src/components/season/use-season';
import { upcomingLabel } from './upcoming';
import { SeasonBanner } from '@/src/components/love-season/season-banner';
import type { ReactNode } from 'react';

type T = ReturnType<typeof useLanguage>['t'];

function dateRange(event: SeasonalEvent, locale: string): string {
    const start = new Date(`${event.start}T00:00:00Z`);
    const end = new Date(`${event.end}T00:00:00Z`);
    try {
        return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).formatRange(start, end);
    } catch {
        return `${event.start} – ${event.end}`;
    }
}

function phaseText(event: SeasonalEvent, today: string, phase: EventPhase, t: T, locale: string): string {
    if (phase === 'live') {
        const days = eventDays(event);
        return `${t('event.phase.live')} · ${t('events.dayOf', { day: days.indexOf(today) + 1, total: days.length })}`;
    }
    if (phase === 'upcoming') return upcomingLabel(today, event.start, t, locale);
    return t('event.phase.ended');
}

const CHIP: Record<EventPhase, string> = {
    live: 'bg-red-600 text-white',
    upcoming: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
    ended: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200',
};

export function EventsHub({ picks, initialDay, jams = null }: { picks: Record<string, PlayComboGame[]>; initialDay?: string; jams?: ReactNode }) {
    const { t, locale } = useLanguage();
    const today = useToday();
    // S11 · The season's headline game opens the page while its event is announced or on: from the
    // server's day first (in the HTML, so nothing moves), then the visitor's clock.
    const headlineDay = today ?? initialDay ?? null;
    const headline = headlineDay ? seasonFeature(headlineDay) : null;
    const headlineGame = headline ? picks[headline.event.slug]?.find((g) => g.id === headline.feature.id) : undefined;

    return (
        <div className="container mx-auto max-w-5xl px-4 py-6 lg:px-8">
            <header className="mb-6">
                <h1 className="text-3xl font-extrabold tracking-tight text-color_text sm:text-4xl">{t('events.title')}</h1>
                <p className="mt-2 max-w-2xl text-color_text_sec">{t('events.subtitle')}</p>
            </header>

            {/* "Mùa Giáng Sinh" (18/12 → 10/01): the main card while it runs; "Giáng Sinh 2026" (its daily games) comes below it. */}
            <SeasonBanner initialDay={initialDay} className="mb-6" big />

            {headline && headlineGame ? <SeasonFeatureCard event={headline.event} feature={headline.feature} title={headlineGame.title} where="events" /> : null}

            {jams}

            {!today ? (
                <div className="h-96 animate-pulse rounded-xl border border-border_detail bg-color_sec" aria-busy="true" />
            ) : (
                <Hub today={today} picks={picks} t={t} locale={locale} />
            )}
        </div>
    );
}

function Hub({ today, picks, t, locale }: { today: string; picks: Record<string, PlayComboGame[]>; t: T; locale: string }) {
    const ordered = orderEvents(today);
    const spotlight = ordered[0];
    if (!spotlight) return <p className="text-color_text_sec">{t('events.none')}</p>;
    const groups: Array<[EventPhase, TranslationKey]> = [
        ['live', 'event.phase.live'],
        ['upcoming', 'events.upcoming'],
        ['ended', 'event.phase.ended'],
    ];

    return (
        <>
            <section aria-label={t('events.featured')}>
                <EventShowcase key={spotlight.slug} event={spotlight} today={today} picks={picks[spotlight.slug] ?? []} />
            </section>

            <h2 className="mt-10 text-xl font-bold text-color_text">{t('events.all')}</h2>
            {groups.map(([phase, heading]) => {
                const list = ordered.filter((e) => eventPhase(today, e) === phase);
                if (!list.length) return null;
                return (
                    <section key={phase} aria-labelledby={`events-${phase}`} className="mt-4">
                        <h3 id={`events-${phase}`} className="mb-2 text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                            {t(heading)}
                        </h3>
                        <ul className="grid gap-3">
                            {list.map((event) => (
                                <li key={event.slug}>
                                    <EventRow event={event} today={today} phase={phase} spotlight={event.slug === spotlight.slug} t={t} locale={locale} />
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </>
    );
}

function EventRow({ event, today, phase, spotlight, t, locale }: { event: SeasonalEvent; today: string; phase: EventPhase; spotlight: boolean; t: T; locale: string }) {
    return (
        <Link
            href={`/events/${event.slug}`}
            aria-current={spotlight ? 'true' : undefined}
            className={`group grid grid-cols-[112px_1fr] items-center gap-4 overflow-hidden rounded-xl border bg-color_sec p-3 transition-colors hover:bg-color_hover sm:grid-cols-[180px_1fr_auto] sm:p-4 ${
                spotlight ? 'border-amber-400 ring-2 ring-amber-400/60' : 'border-border_detail'
            } ${phase === 'ended' ? 'opacity-75' : ''}`}
        >
            <span className="relative block aspect-[3/2] overflow-hidden rounded-lg">
                <SeasonScene season={event.season} />
            </span>
            <span className="min-w-0">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${CHIP[phase]}`}>
                    {phase === 'live' ? <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> : null}
                    {phaseText(event, today, phase, t, locale)}
                </span>
                <span className="mt-1.5 block text-lg font-bold text-color_text sm:text-xl">
                    <span aria-hidden="true">{event.emoji} </span>
                    {t(event.copy.title)}
                </span>
                <span className="block text-sm text-color_text_sec">{dateRange(event, locale)}</span>
            </span>
            <span className="col-span-2 inline-flex min-h-11 items-center justify-center rounded-md bg-color_accent px-4 text-sm font-semibold text-white group-hover:opacity-90 sm:col-span-1 dark:text-background">
                {t('events.open')}
                <span aria-hidden="true" className="ms-1">›</span>
            </span>
        </Link>
    );
}
