'use client';

/**
 * /events/christmas-season: the event page. Phone first: the lamps and the chapter running now come
 * first; past chapters fold into a short card; chapters to come show when they open. On a laptop the
 * lamps, the progress and the sky moments stay in a side column next to the chapters.
 *
 * Luật A6: everyone is invited; progress counts what people do together; nothing asks about belief;
 * each chapter's message is the gist in plain words, on this page only (never while playing).
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import {
    CHAPTERS,
    ORBIT_LAB_PATH,
    QUIZ_DAYS_NEED,
    SPARKS_PER_DAY,
    TET_EVENT_PATH,
    chapterPhase,
    chapterStartMs,
    doneCount,
    tetTeaser,
    type Chapter,
} from '@/src/lib/love-season/campaign';
import type { SkyMoment } from '@/src/lib/love-season/sky';
import type { SeasonView as View, ShipView } from '@/src/lib/love-season/server';
import { splitMs, vnText } from '@/src/components/astro/countdown';
import { SeasonDiagram } from './season-diagram';
import { useCampaignNow, useLoveSeason } from './use-campaign';
import { QuizPanel } from './quiz-panel';
import { CHIP, DAYS, MESSAGE, TITLE } from './labels';
import { CHRISTMAS_2026 } from '@/src/lib/events/seasonal';
import { vnDayAt } from '@/src/lib/love-season/campaign';

const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

type T = ReturnType<typeof useLanguage>['t'];

function dayRange(c: Chapter, locale: string): string {
    try {
        return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' }).formatRange(new Date(`${c.start}T00:00:00Z`), new Date(`${c.end}T00:00:00Z`));
    } catch {
        return `${c.start} – ${c.end}`;
    }
}

function waitText(ms: number, t: T): string {
    const { d, h, m, s } = splitMs(ms);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d > 0 ? `${t('astro.days', { n: d })} ` : ''}${p(h)}:${p(m)}:${p(s)}`;
}

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
    const pct = max > 0 ? Math.min(100, Math.round((value * 100) / max)) : 0;
    return (
        <div>
            <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-color_text">{label}</span>
                {value >= max ? <span aria-hidden>✅</span> : null}
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-color_hover" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} aria-label={label}>
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

function shipName(s: ShipView, t: T): string {
    if (s.kind === 'PLAYER') return t('love.ship.me');
    return s.family ? `${t('love.ship.family')} · ${s.name ?? ''}` : (s.name ?? '');
}

function ShipRow({ ship, chapter, t }: { ship: ShipView; chapter: Chapter; t: T }) {
    const done = ship.done[chapter.n - 1];
    const body =
        chapter.n === 1 ? (
            <Bar value={ship.fire.sparks} max={ship.fire.target} label={t('love.fire', { n: ship.fire.sparks, target: ship.fire.target })} />
        ) : chapter.n === 2 ? (
            <Bar value={ship.love.steps} max={ship.love.need} label={t('love.steps', { n: ship.love.steps, need: ship.love.need })} />
        ) : (
            <Bar value={ship.quiz.days} max={ship.quiz.need} label={t('love.days', { n: ship.quiz.days, need: ship.quiz.need })} />
        );
    return (
        <li className="rounded-xl bg-color_sec px-3 py-2">
            <p className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                <span className="truncate">{shipName(ship, t)}</span>
                {done ? <span className="flex-none rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold normal-case tracking-normal text-stone-900">{t('love.doneTag')}</span> : null}
            </p>
            {body}
        </li>
    );
}

function ChapterCard({ chapter, now, view, done, t, locale, onShare }: { chapter: Chapter; now: number; view: View | null; done: readonly boolean[]; t: T; locale: string; onShare: (c: Chapter) => void }) {
    const phase = chapterPhase(chapter.n, now);
    const mine = done[chapter.n - 1];
    const ships = view?.personal ? [...view.groups, view.personal] : [];
    const goal =
        chapter.n === 1
            ? t('love.ch1.goal', { cap: SPARKS_PER_DAY })
            : chapter.n === 2
              ? t('love.ch2.goal', { need: view?.groups[0]?.love.need ?? 3 })
              : t('love.ch3.goal', { need: QUIZ_DAYS_NEED });
    const open = phase === 'live';
    return (
        <article
            id={`chang-${chapter.n}`}
            aria-labelledby={`ls-ch-${chapter.n}`}
            className={`scroll-mt-24 rounded-2xl border p-4 sm:p-5 ${open ? 'border-amber-400 bg-amber-500/5 ring-1 ring-amber-400/50' : 'border-border_detail bg-color_sec/40'}`}
        >
            <header className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                    {t('love.chapter', { n: chapter.n })} · {dayRange(chapter, locale)}
                </p>
                {phase === 'live' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                        <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                        {t('love.phase.live')}
                    </span>
                ) : phase === 'locked' ? (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-indigo-900 dark:bg-indigo-900/50 dark:text-indigo-100">
                        🔒 {t('love.phase.locked')} {waitText(chapterStartMs(chapter.n) - now, t)}
                    </span>
                ) : (
                    <span className="rounded-full bg-zinc-200 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">{t('love.phase.past')}</span>
                )}
            </header>
            <h3 id={`ls-ch-${chapter.n}`} className="mt-2 text-lg font-bold text-color_text sm:text-xl">
                <span aria-hidden>{chapter.icon} </span>
                {t(TITLE[chapter.key])}
                {mine ? <span className="ms-2 rounded-full bg-amber-400 px-2 py-0.5 align-middle text-xs font-bold text-stone-900">{t('love.doneTag')}</span> : null}
            </h3>
            <p className="text-sm text-color_text_sec">{t(DAYS[chapter.key])}</p>
            <blockquote className="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-400/10 px-3 py-2 text-base font-semibold text-color_text">
                <span className="sr-only">{t('love.message')}: </span>
                {t(MESSAGE[chapter.key])}
            </blockquote>
            {phase !== 'past' || !mine ? <p className="mt-3 text-sm text-color_text_sec">{goal}</p> : null}
            {phase !== 'locked' ? (
                <p className="mt-3 flex gap-2 rounded-xl bg-indigo-500/10 px-3 py-2 text-sm text-color_text">
                    <span aria-hidden className="text-lg leading-none">🤖</span>
                    <span>
                        <span className="font-semibold">Chip: </span>
                        {t(CHIP[chapter.key])}
                    </span>
                </p>
            ) : null}
            {phase !== 'locked' && ships.length ? (
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {ships.map((s) => (
                        <ShipRow key={s.groupId ?? 'me'} ship={s} chapter={chapter} t={t} />
                    ))}
                </ul>
            ) : null}
            {phase === 'live' && chapter.n === 1 && view?.personal ? (
                <p className="mt-2 text-xs text-color_text_sec">{t('love.fireToday', { n: view.personal.fire.mineToday, cap: SPARKS_PER_DAY })}</p>
            ) : null}
            {chapter.n === 3 && phase !== 'locked' ? <QuizPanel now={now} signedIn={Boolean(view?.signedIn)} /> : null}
            {chapter.n === 3 && phase !== 'locked' && view?.orbitBadge ? <p className="mt-2 text-sm font-semibold text-color_text">🛰️ {t('love.ch3.badge')}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
                {open && chapter.n !== 3 ? (
                    <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 dark:text-background">
                        🎮 {t('love.play')}
                    </Link>
                ) : null}
                {chapter.n === 3 && phase !== 'locked' ? (
                    <Link href={ORBIT_LAB_PATH} className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-semibold text-color_text hover:bg-color_hover">
                        🧪 {t('love.ch3.lab')} ›
                    </Link>
                ) : null}
                {mine ? (
                    <button type="button" onClick={() => onShare(chapter)} className="inline-flex min-h-11 items-center rounded-lg border border-amber-400/70 px-4 text-sm font-semibold text-color_text hover:bg-amber-400/10">
                        📤 {t('love.share')}
                    </button>
                ) : null}
            </div>
        </article>
    );
}

function SkyList({ moments, t, locale }: { moments: readonly SkyMoment[]; t: T; locale: string }) {
    const name = (m: SkyMoment) => (m.kind === 'solstice' ? t('love.sky.solstice') : m.kind === 'perihelion' ? t('love.sky.perihelion') : t('love.sky.meteors'));
    return (
        <section aria-labelledby="ls-sky" className="rounded-2xl border border-border_detail p-4">
            <h2 id="ls-sky" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                🔭 {t('love.sky.title')}
            </h2>
            <ul className="mt-2 space-y-2">
                {moments.map((m) => {
                    const inner = (
                        <>
                            <span className="block text-sm font-semibold text-color_text">{name(m)}</span>
                            {m.at ? (
                                <span className="block text-xs text-color_text_sec">
                                    {vnText(m.at, locale)} {t('love.sky.vn')}
                                    {m.errorMin ? ` · ${t('love.sky.error', { n: m.errorMin })}` : ''}
                                </span>
                            ) : null}
                        </>
                    );
                    return (
                        <li key={m.id}>
                            {m.astroId ? (
                                <Link href={`/events/sky/${m.astroId}`} className="block min-h-11 rounded-xl bg-color_sec px-3 py-2 hover:bg-color_hover">
                                    {inner}
                                </Link>
                            ) : (
                                <div className="rounded-xl bg-color_sec px-3 py-2">{inner}</div>
                            )}
                        </li>
                    );
                })}
            </ul>
            <p className="mt-2 text-xs text-color_text_sec">{t('love.sky.note')}</p>
        </section>
    );
}

export function SeasonView({ moments, tet }: { moments: SkyMoment[]; tet: SkyMoment | null }) {
    const { t, locale } = useLanguage();
    const { view, failed, offset, retry } = useLoveSeason();
    const now = useCampaignNow(offset);
    const [sharing, setSharing] = useState<Chapter | null>(null);
    const done = view?.done ?? [false, false, false];
    const names = CHAPTERS.map((c) => t(TITLE[c.key]));

    const live = now !== null ? CHAPTERS.find((c) => chapterPhase(c.n, now) === 'live') : undefined;
    const ordered = live ? [live, ...CHAPTERS.filter((c) => c.n !== live.n)] : CHAPTERS;

    return (
        <div className="container mx-auto max-w-6xl px-4 py-6 lg:px-8">
            <header className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e1b4b] via-[#3b2a6b] to-[#7c2d12] p-5 text-white shadow-lg sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">⭐ {t('love.kicker')}</p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('love.title')}</h1>
                <p className="mt-2 max-w-2xl text-amber-50">{t('love.tagline')}</p>
                <p className="mt-2 max-w-2xl text-sm font-semibold text-amber-100">{t('love.welcome')}</p>
                <p className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-amber-300 px-3 py-1 font-bold text-stone-900">{t('love.motto')}</span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-amber-50">{t('love.rules')}</span>
                </p>
            </header>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
                <aside className="space-y-4 lg:sticky lg:top-24">
                    <section aria-labelledby="ls-lamps" className="rounded-2xl border border-border_detail bg-[#14112e] p-3 sm:p-4">
                        <h2 id="ls-lamps" className="sr-only">
                            {t('love.diagram')}
                        </h2>
                        <SeasonDiagram done={done} names={names} label={t('love.diagram')} />
                        <p className="mt-1 text-center text-sm font-semibold text-amber-100">{t('love.count', { n: doneCount(done) })}</p>
                    </section>

                    {/* "Giáng Sinh 2026" (18–31/12) is the season's daily games: linked, not repeated. */}
                    {now !== null && vnDayAt(now) <= CHRISTMAS_2026.end ? (
                        <section aria-labelledby="ls-daily" className="rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-4">
                            <h2 id="ls-daily" className="font-bold text-color_text">
                                🎄 {t('love.daily')}
                            </h2>
                            <p className="mt-1 text-sm text-color_text_sec">{t('love.daily.body')}</p>
                            <Link href={`/events/${CHRISTMAS_2026.slug}`} className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:opacity-90">
                                {t('love.daily.open')} ›
                            </Link>
                        </section>
                    ) : null}

                    {failed ? (
                        <div className="rounded-2xl border border-border_detail p-4 text-sm text-color_text">
                            <p>{t('love.unavailable')}</p>
                            <button type="button" onClick={retry} className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                                {t('love.retry')}
                            </button>
                        </div>
                    ) : view && !view.signedIn ? (
                        <div className="rounded-2xl border border-border_detail p-4 text-sm text-color_text">
                            <p>{t('love.signIn')}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                <Link href="/auth/sign-in" className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 font-semibold text-white hover:opacity-90 dark:text-background">
                                    {t('love.signInCta')}
                                </Link>
                                <Link href="/" className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                                    🎮 {t('love.play')}
                                </Link>
                            </div>
                        </div>
                    ) : view && view.groups.length === 0 ? (
                        <div className="rounded-2xl border border-border_detail p-4 text-sm text-color_text">
                            <p>{t('love.noGroup')}</p>
                            <Link href="/friends" className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                                👥 {t('love.makeGroup')}
                            </Link>
                        </div>
                    ) : null}

                    {doneCount(done) === 3 ? (
                        <section className="rounded-2xl border border-amber-400 bg-amber-400/10 p-4">
                            <h2 className="font-bold text-color_text">🏅 {t('love.done.title')}</h2>
                            <p className="mt-1 text-sm text-color_text">{t('love.done.body')}</p>
                        </section>
                    ) : null}

                    <div className="hidden lg:block">
                        <SkyList moments={moments} t={t} locale={locale} />
                    </div>
                </aside>

                <div className="min-w-0 space-y-4">
                    {now === null ? (
                        <div className="h-64 animate-pulse rounded-2xl border border-border_detail bg-color_sec" aria-busy="true" />
                    ) : (
                        ordered.map((c) => <ChapterCard key={c.n} chapter={c} now={now} view={view} done={done} t={t} locale={locale} onShare={setSharing} />)
                    )}

                    {now !== null && tet && tetTeaser(now, done) ? (
                        <section aria-labelledby="ls-next" className="rounded-2xl bg-gradient-to-br from-red-800 via-red-900 to-amber-800 p-5 text-white">
                            <h2 id="ls-next" className="text-lg font-bold">
                                🌸 {t('love.next.title')}
                            </h2>
                            <p className="mt-1 text-sm text-amber-50">{t('love.next.body', { time: tet.at ? vnText(tet.at, locale) : '' })}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <Link href={TET_EVENT_PATH} className="inline-flex min-h-11 items-center rounded-lg bg-amber-300 px-4 text-sm font-semibold text-stone-900 hover:opacity-90">
                                    {t('love.next.open')} ›
                                </Link>
                                {tet.astroId ? (
                                    <Link href={`/events/sky/${tet.astroId}`} className="inline-flex min-h-11 items-center rounded-lg border border-white/40 px-4 text-sm font-semibold hover:bg-white/10">
                                        🔭 {tet.at ? vnText(tet.at, locale) : ''}
                                    </Link>
                                ) : null}
                            </div>
                        </section>
                    ) : null}

                    <div className="lg:hidden">
                        <SkyList moments={moments} t={t} locale={locale} />
                    </div>

                    <section aria-labelledby="ls-src" className="rounded-2xl border border-border_detail p-4 text-xs text-color_text_sec">
                        <h2 id="ls-src" className="font-semibold uppercase tracking-wide">
                            {t('love.sources')}
                        </h2>
                        <p className="mt-1">{t('love.sources.body')}</p>
                    </section>
                </div>
            </div>
            {sharing ? (
                <ShareSheet
                    target={{ kind: 'SEASON', score: sharing.n, text: t('love.shareText', { name: t(TITLE[sharing.key]) }), title: `${t('love.title')} · ${t(TITLE[sharing.key])}` }}
                    surface="love-season"
                    onClose={() => setSharing(null)}
                />
            ) : null}
        </div>
    );
}
