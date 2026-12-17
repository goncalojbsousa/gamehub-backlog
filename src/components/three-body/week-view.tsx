'use client';

/**
 * Tuần lễ Ba Vật Thể · /events/tuan-le-ba-vat-the. The week in one page: what the three-body problem
 * is, the real sky that week (the Moon's first quarter, as src/lib/astro works it out), the three
 * light missions with the "Nhà quỹ đạo" badge, "Ánh sáng đi bao lâu" and Chíp's Fermi question.
 * No fee, no prize, nothing left to chance, no stake: everyone who does the three missions gets it.
 */

import { useCopy, type CopyKey } from './use-copy';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { BADGE_STEPS, STEPS, THREE_BODY_WEEK, WEEK_FROM, weekPhase, type Step } from '@/src/lib/events/three-body-week';
import { QUARTER_ERROR_H, type Quarter } from '@/src/lib/astro/moon-phase';
import { Countdown, vnText } from '@/src/components/astro/countdown';
import { useToday } from '@/src/components/season/use-season';
import { ChipLine } from '@/src/components/journey/solar/ui';
import { LightTimeCard } from './light-time-card';
import { FermiCard } from './fermi-card';
import { useWeekSteps } from './use-tb';

const card = 'rounded-2xl border border-border_detail bg-color_sec p-4';

export function WeekView({ sky }: { sky: { quarter: Quarter; at: string }[] }) {
    const { locale } = useLanguage();
    const t = useCopy();
    const today = useToday();
    const phase = today ? weekPhase(today) : null;
    const { steps, mark } = useWeekSteps();
    const { isAuthenticated } = useUser();
    const [groups, setGroups] = useState<{ id: string; name: string }[]>([]);
    useEffect(() => {
        if (!isAuthenticated) return;
        let live = true;
        fetch('/api/friends', { credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then((b: { groups?: { id: string; name: string }[] } | null) => live && setGroups((b?.groups ?? []).map((g) => ({ id: g.id, name: g.name }))))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [isAuthenticated]);

    // Dates are formatted by the browser only: Node's and the browser's Intl can differ (hydration).
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const done = steps?.length ?? 0;
    const range = (() => {
        if (!mounted) return '11–17/01/2027';
        try {
            return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).formatRange(
                new Date(`${THREE_BODY_WEEK.start}T00:00:00Z`),
                new Date(`${THREE_BODY_WEEK.end}T00:00:00Z`)
            );
        } catch {
            return `${THREE_BODY_WEEK.start} – ${THREE_BODY_WEEK.end}`;
        }
    })();
    const missionHref: Record<Step, string> = { LAB: '/journey/system/lab', LIGHT: '#tb-light', FERMI: '#cau-hoi', COMET: '/journey/system/lab#lai-khoi-lanh' };
    const live = phase === 'live';

    return (
        <div className="container mx-auto max-w-6xl px-4 py-6 lg:px-8">
            <Link href="/events" className="inline-flex min-h-11 items-center text-sm text-color_text_sec hover:text-color_text">
                ← {t('events.title')}
            </Link>
            <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-900 p-5 text-white sm:p-8">
                <TrioArt />
                <div className="relative max-w-2xl">
                    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-200">
                        <span aria-hidden>{THREE_BODY_WEEK.emoji} </span>
                        {range}
                    </p>
                    <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{t('tb.week.title')}</h1>
                    <p className="mt-3 text-indigo-50">{t('tb.week.subtitle')}</p>
                    <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm">
                        {phase === 'upcoming' ? (
                            <>
                                {t('tb.week.startsIn')} <Countdown at={WEEK_FROM.toISOString()} className="font-semibold" />
                            </>
                        ) : phase === 'live' ? (
                            <>
                                <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 motion-reduce:animate-none" /> {t('event.phase.live')}
                            </>
                        ) : phase === 'ended' ? (
                            t('event.phase.ended')
                        ) : (
                            '…'
                        )}
                    </p>
                    <p className="mt-3 text-xs text-indigo-200">{t('tb.week.rules')}</p>
                </div>
            </header>
            {/* Bốn tín hiệu: this week is its chapter 4. */}
            <p className="mt-3 text-sm">
                <Link href="/events/bon-tin-hieu" className="inline-flex min-h-11 items-center font-semibold text-color_accent hover:underline">
                    📡 {t('tb.week.chapter')} →
                </Link>
            </p>

            <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
                <div className="grid min-w-0 gap-4">
                    <section aria-labelledby="tb-missions" className={card}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 id="tb-missions" className="text-lg font-bold text-color_text">
                                {t('tb.week.missions')}
                            </h2>
                            <span className="text-sm tabular-nums text-color_text_sec">{t('tb.week.progress', { n: done, total: BADGE_STEPS })}</span>
                        </div>
                        <ol className="mt-3 grid gap-2">
                            {STEPS.map((s, i) => {
                                const ok = steps?.includes(s) ?? false;
                                return (
                                    <li key={s}>
                                        <Link
                                            href={missionHref[s]}
                                            className={`flex min-h-14 items-center gap-3 rounded-xl border p-3 ${ok ? 'border-emerald-500/60 bg-emerald-500/5' : 'border-border_detail hover:bg-color_hover'}`}
                                        >
                                            <span aria-hidden className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-bold ${ok ? 'bg-emerald-500 text-white' : 'bg-color_main text-color_text'}`}>
                                                {ok ? '✓' : i + 1}
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block font-semibold text-color_text">{t(`tb.mission.${s}.title` as CopyKey)}</span>
                                                <span className="block text-sm text-color_text_sec">{t(`tb.mission.${s}.text` as CopyKey)}</span>
                                            </span>
                                            <span className="sr-only">{ok ? t('tb.week.done') : ''}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                        <div className="mt-3 flex items-center gap-3 rounded-xl bg-amber-500/10 p-3">
                            <span aria-hidden className="text-3xl">{done >= BADGE_STEPS ? '🏅' : '🛰️'}</span>
                            <div className="min-w-0 text-sm">
                                <p className="font-semibold text-color_text">{t('badge.orbitKeeper.name')}</p>
                                <p className="text-color_text_sec">{done >= BADGE_STEPS ? t('tb.week.badgeEarned') : live ? t('badge.orbitKeeper.desc', { target: BADGE_STEPS }) : t('tb.week.badgeWhen')}</p>
                            </div>
                        </div>
                        <Link href="/journey/system/lab" className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-base font-bold text-white hover:bg-blue-700">
                            🪐 {t('tb.week.openLab')}
                        </Link>
                    </section>

                    <section aria-labelledby="tb-what" className={card}>
                        <h2 id="tb-what" className="text-lg font-bold text-color_text">
                            {t('tb.week.whatTitle')}
                        </h2>
                        <p className="mt-2 text-sm text-color_text">{t('tb.week.what1')}</p>
                        <p className="mt-2 text-sm text-color_text">{t('tb.week.what2')}</p>
                        <p className="mt-2 text-sm text-color_text">{t('tb.week.what3')}</p>
                        <div className="mt-3">
                            <ChipLine text={t('tb.why.one')} />
                        </div>
                    </section>

                    {sky.length ? (
                        <section aria-labelledby="tb-sky" className={card}>
                            <h2 id="tb-sky" className="text-lg font-bold text-color_text">
                                <span aria-hidden>🌓 </span>
                                {t('tb.sky.title')}
                            </h2>
                            <ul className="mt-2 space-y-2">
                                {sky.map((q) => (
                                    <li key={q.at} className="text-sm text-color_text">
                                        <span className="font-semibold">{t(`tb.sky.${q.quarter}` as CopyKey)}</span> · {mounted ? vnText(q.at, locale) : ''} {t('tb.sky.vn')} ·{' '}
                                        <Countdown at={q.at} />
                                        <p className="text-color_text_sec">{t(`tb.sky.${q.quarter}Note` as CopyKey)}</p>
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-2 text-xs text-color_text_sec">{t('tb.sky.error', { h: QUARTER_ERROR_H })}</p>
                        </section>
                    ) : null}
                </div>

                <div className="grid min-w-0 gap-4">
                    <LightTimeCard onStep={() => mark('LIGHT')} />
                    <FermiCard groups={groups} onStep={() => mark('FERMI')} id="cau-hoi" />
                </div>
            </div>
        </div>
    );
}

/** Three bodies on three paths, in CSS and SVG: nothing to download. */
function TrioArt() {
    return (
        <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute -right-10 top-1/2 h-64 w-64 -translate-y-1/2 opacity-60 sm:right-4 sm:h-72 sm:w-72">
            <path d="M100,100 C140,40 190,70 160,110 C130,150 70,150 40,110 C10,70 60,40 100,100 Z" fill="none" stroke="#f472b6" strokeWidth="1.5" opacity="0.8" />
            <path d="M100,100 C60,160 10,130 40,90 C70,50 130,50 160,90 C190,130 140,160 100,100 Z" fill="none" stroke="#34d399" strokeWidth="1.5" opacity="0.6" />
            <circle cx="160" cy="110" r="6" fill="#f472b6" />
            <circle cx="40" cy="90" r="6" fill="#34d399" />
            <circle cx="100" cy="100" r="6" fill="#60a5fa" />
            {[
                [20, 30],
                [180, 20],
                [150, 180],
                [30, 170],
                [90, 20],
            ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill="#e0e7ff" />
            ))}
        </svg>
    );
}
