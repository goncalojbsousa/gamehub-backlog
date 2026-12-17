'use client';

/**
 * /events/bon-tin-hieu: the campaign page. Phone first: the diagram and the chapter running now
 * come first; past chapters fold into one line each; chapters to come show when they open (a
 * calendar date, not a pressure timer). On a laptop the diagram, the progress and the sky moments
 * stay in a side column next to the chapters.
 *
 * Wording: curious and family-friendly, free, badges and decorations only, nothing left to chance, nobody against anybody.
 */

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import {
    CHAPTERS,
    FERMI_ANSWER_PATH,
    ORBIT_LAB_PATH,
    SPARKS_PER_DAY,
    TET_EVENT_PATH,
    THREE_BODY_EVENT_PATH,
    chapterPhase,
    chapterStartMs,
    fermiOpen,
    letterCount,
    tetTeaser,
    type Chapter,
} from '@/src/lib/four-signals/campaign';
import type { SkyMoment } from '@/src/lib/four-signals/sky';
import type { FourSignalsView as View, ShipView } from '@/src/lib/four-signals/server';
import { splitMs, vnText } from '@/src/components/astro/countdown';
import { SignalDiagram } from './signal-diagram';
import { useCampaignNow, useFourSignals } from './use-campaign';
import { QuizPanel } from './quiz-panel';
import { StoryMap } from './story-map';
import { chapterStartMs as storyEnd } from '@/src/lib/four-signals/campaign';

const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

type T = ReturnType<typeof useLanguage>['t'];

const TITLE: Record<Chapter['key'], TranslationKey> = { survival: 'signals.ch1.title', expansion: 'signals.ch2.title', doubt: 'signals.ch3.title', boom: 'signals.ch4.title' };
const STORY: Record<Chapter['key'], TranslationKey> = { survival: 'signals.story.ch1', expansion: 'signals.story.ch2', doubt: 'signals.story.ch3', boom: 'signals.story.ch4' };
const CHIP: Record<Chapter['key'], TranslationKey> = { survival: 'signals.ch1.chip', expansion: 'signals.ch2.chip', doubt: 'signals.ch3.chip', boom: 'signals.ch4.chip' };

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

/** Chương 2 · the group's own snowball: bigger with every member (the snowball rule). */
function Snowball({ members, fresh, t }: { members: number; fresh: boolean; t: T }) {
    const r = Math.min(26, 8 + Math.sqrt(Math.max(1, members)) * 5);
    return (
        <div className="mt-2 flex items-center gap-3">
            <svg viewBox="0 0 60 60" className="h-12 w-12 flex-none" aria-hidden>
                <circle cx={30} cy={30} r={r} fill="#f8fafc" stroke="#7dd3fc" strokeWidth={2} />
                <path d={`M ${30 - r * 0.6} ${30 - r * 0.2} q ${r * 0.5} ${-r * 0.4} ${r * 1.1} ${r * 0.1}`} stroke="#7dd3fc" strokeWidth={1.5} fill="none" />
            </svg>
            <p className="text-xs text-color_text_sec">
                {t('signals.snowball', { n: members })}
                {fresh ? <span className="block font-semibold text-sky-700 dark:text-sky-300">❄️ {t('signals.snowballNew')}</span> : null}
            </p>
        </div>
    );
}

function shipName(s: ShipView, t: T): string {
    if (s.kind === 'PLAYER') return t('signals.ship.me');
    return s.family ? `${t('signals.ship.family')} · ${s.name ?? ''}` : (s.name ?? '');
}

/** One ship's numbers for one chapter. */
function ShipRow({ ship, chapter, t }: { ship: ShipView; chapter: Chapter; t: T }) {
    const done = ship.decoded[chapter.n - 1];
    let body: React.ReactNode = null;
    if (chapter.n === 1) body = <Bar value={ship.fire.sparks} max={ship.fire.target} label={t('signals.fire', { n: ship.fire.sparks, target: ship.fire.target })} />;
    if (chapter.n === 2)
        body = (
            <>
                <Bar value={ship.expansion.steps} max={ship.expansion.need} label={t('signals.steps', { n: ship.expansion.steps, need: ship.expansion.need })} />
                {ship.kind === 'GROUP' ? <Snowball members={ship.members} fresh={ship.expansion.parts.newMembers > 0} t={t} /> : null}
            </>
        );
    if (chapter.n === 3) body = <Bar value={ship.quiz.days} max={ship.quiz.need} label={t('signals.days', { n: ship.quiz.days, need: ship.quiz.need })} />;
    if (chapter.n === 4) body = ship.orbit === null ? <p className="text-sm text-color_text_sec">{t('signals.ch4.preparing')}</p> : <p className="text-sm text-color_text">{t('signals.orbitHolders', { n: ship.orbit })}</p>;
    return (
        <li className="rounded-xl bg-color_sec px-3 py-2">
            <p className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                <span className="truncate">{shipName(ship, t)}</span>
                {done ? <span className="flex-none rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold normal-case tracking-normal text-stone-900">{t('signals.decoded')}</span> : null}
            </p>
            {body}
        </li>
    );
}

function ChapterCard({ chapter, now, view, letters, t, locale, onShare }: { chapter: Chapter; now: number; view: View | null; letters: readonly boolean[]; t: T; locale: string; onShare: (c: Chapter) => void }) {
    const phase = chapterPhase(chapter.n, now);
    const mine = letters[chapter.n - 1];
    const ships = view?.personal ? [...view.groups, view.personal] : [];
    const goal =
        chapter.n === 1
            ? t('signals.ch1.goal', { cap: SPARKS_PER_DAY })
            : chapter.n === 2
              ? t('signals.ch2.goal', { need: view?.groups[0]?.expansion.need ?? 3 })
              : chapter.n === 3
                ? t('signals.ch3.goal', { need: 5 })
                : t('signals.ch4.goal');
    const open = phase === 'live';
    return (
        <article
            id={`chuong-${chapter.n}`}
            aria-labelledby={`ch-${chapter.n}-title`}
            className={`scroll-mt-24 rounded-2xl border p-4 sm:p-5 ${open ? 'border-amber-400 bg-amber-500/5 ring-1 ring-amber-400/50' : 'border-border_detail bg-color_sec/40'}`}
        >
            <header className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                    {t('signals.chapter', { n: chapter.n })} · {dayRange(chapter, locale)}
                </p>
                {phase === 'live' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                        <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                        {t('signals.phase.live')}
                    </span>
                ) : phase === 'locked' ? (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-indigo-900 dark:bg-indigo-900/50 dark:text-indigo-100">
                        🔒 {t('signals.phase.locked')} {waitText(chapterStartMs(chapter.n) - now, t)}
                    </span>
                ) : (
                    <span className="rounded-full bg-zinc-200 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">{t('signals.phase.past')}</span>
                )}
            </header>
            <h3 id={`ch-${chapter.n}-title`} className="mt-2 text-lg font-bold text-color_text sm:text-xl">
                <span aria-hidden>{chapter.icon} </span>
                {t(TITLE[chapter.key])}
            </h3>
            <p className="mt-1 text-sm font-semibold text-color_text">
                {mine ? (
                    <span className="text-amber-600 dark:text-amber-300">“{chapter.word}”</span>
                ) : (
                    <span className="text-color_text_sec">🔒 {t('signals.locked')}</span>
                )}
            </p>
            {phase !== 'past' || !mine ? <p className="mt-2 text-sm text-color_text_sec">{goal}</p> : null}
            {phase !== 'locked' ? (
                <p className="mt-3 rounded-xl bg-sky-500/10 px-3 py-2 text-sm text-color_text">
                    <span className="mr-1 rounded bg-amber-300 px-1.5 py-0.5 text-[11px] font-bold uppercase text-stone-900">{t('signals.story.label')}</span>
                    {t(STORY[chapter.key])}
                </p>
            ) : null}
            {phase !== 'locked' ? (
                <p className="mt-3 flex gap-2 rounded-xl bg-indigo-500/10 px-3 py-2 text-sm text-color_text">
                    <span aria-hidden className="text-lg leading-none">🤖</span>
                    <span>
                        <span className="font-semibold">Chíp: </span>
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
                <p className="mt-2 text-xs text-color_text_sec">{t('signals.fireToday', { n: view.personal.fire.mineToday, cap: SPARKS_PER_DAY })}</p>
            ) : null}
            {chapter.n === 4 && phase !== 'locked' && view?.planPieces !== null && view?.planPieces !== undefined ? (
                <p className="mt-2 text-sm font-semibold text-color_text">🧩 {t('signals.planPieces', { n: view.planPieces.toLocaleString(locale) })}</p>
            ) : null}
            {chapter.n === 3 && phase !== 'locked' ? <QuizPanel now={now} signedIn={Boolean(view?.signedIn)} /> : null}
            <div className="mt-3 flex flex-wrap gap-2">
                {open && (chapter.n === 1 || chapter.n === 2) ? (
                    <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 dark:text-background">
                        🎮 {t('signals.play')}
                    </Link>
                ) : null}
                {chapter.n === 4 && phase !== 'locked' ? (
                    <>
                        <Link href={THREE_BODY_EVENT_PATH} className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 dark:text-background">
                            {t('signals.ch4.event')} ›
                        </Link>
                        <Link href={ORBIT_LAB_PATH} className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-semibold text-color_text hover:bg-color_hover">
                            🧪 {t('signals.ch4.lab')}
                        </Link>
                    </>
                ) : null}
                {mine ? (
                    <button type="button" onClick={() => onShare(chapter)} className="inline-flex min-h-11 items-center rounded-lg border border-amber-400/70 px-4 text-sm font-semibold text-color_text hover:bg-amber-400/10">
                        📤 {t('signals.share')}
                    </button>
                ) : null}
            </div>
        </article>
    );
}

function SkyList({ moments, t, locale }: { moments: readonly SkyMoment[]; t: T; locale: string }) {
    const name = (m: SkyMoment) => (m.kind === 'solstice' ? t('signals.sky.solstice') : m.kind === 'perihelion' ? t('signals.sky.perihelion') : t('signals.sky.meteors'));
    return (
        <section aria-labelledby="sig-sky" className="rounded-2xl border border-border_detail p-4">
            <h2 id="sig-sky" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                🔭 {t('signals.sky.title')}
            </h2>
            <ul className="mt-2 space-y-2">
                {moments.map((m) => {
                    const inner = (
                        <>
                            <span className="block text-sm font-semibold text-color_text">{name(m)}</span>
                            {m.at ? (
                                <span className="block text-xs text-color_text_sec">
                                    {vnText(m.at, locale)} {t('signals.sky.vn')}
                                    {m.errorMin ? ` · ${t('signals.sky.error', { n: m.errorMin })}` : ''}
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
            <p className="mt-2 text-xs text-color_text_sec">{t('signals.sky.note')}</p>
        </section>
    );
}

export function FourSignalsView({ moments, tet }: { moments: SkyMoment[]; tet: SkyMoment | null }) {
    const { t, locale } = useLanguage();
    const { view, failed, offset, retry } = useFourSignals();
    const now = useCampaignNow(offset);
    const [sharing, setSharing] = useState<Chapter | null>(null);
    const letters = view?.letters ?? [false, false, false, false];
    const question = now !== null && fermiOpen(now);

    // Phone order: the chapter running now first, then the others in their order.
    const live = now !== null ? CHAPTERS.find((c) => chapterPhase(c.n, now) === 'live') : undefined;
    const ordered = live ? [live, ...CHAPTERS.filter((c) => c.n !== live.n)] : CHAPTERS;

    return (
        <div className="container mx-auto max-w-6xl px-4 py-6 lg:px-8">
            <header className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1026] via-[#1e1b4b] to-[#312e81] p-5 text-white shadow-lg sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">📡 {t('signals.kicker')}</p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('signals.title')}</h1>
                <p className="mt-2 max-w-2xl text-indigo-50">{t('signals.tagline')}</p>
                <p className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-amber-300 px-3 py-1 font-bold text-stone-900">{t('signals.motto')}</span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-indigo-50">{t('signals.rules')}</span>
                </p>
            </header>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
                <aside className="space-y-4 lg:sticky lg:top-24">
                    <section aria-labelledby="sig-map" className="rounded-2xl border border-border_detail bg-[#0b1026] p-3 sm:p-4">
                        <h2 id="sig-map" className="sr-only">
                            {t('signals.diagram')}
                        </h2>
                        <SignalDiagram letters={letters} question={question} label={t('signals.diagram')} lockedText={t('signals.locked')} />
                        <p className="mt-2 text-center text-sm font-semibold text-indigo-100">{t('signals.letters', { n: letterCount(letters) })}</p>
                        <div className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-center">
                            {question ? (
                                <>
                                    <p className="text-lg font-bold text-amber-200">“{t('signals.fermi.question')}”</p>
                                    <p className="mt-1 text-xs text-indigo-100">{t('signals.fermi.note')}</p>
                                    <Link href={FERMI_ANSWER_PATH} className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-amber-300 px-4 text-sm font-semibold text-stone-900 hover:opacity-90">
                                        ✍️ {t('signals.fermi.answer')}
                                    </Link>
                                </>
                            ) : (
                                <p className="text-sm text-indigo-100">
                                    <span className="font-semibold">{t('signals.fermi.title')}: </span>
                                    {t('signals.fermi.locked')}
                                </p>
                            )}
                        </div>
                    </section>

                    {now !== null && now >= storyEnd(1) ? (
                        <section aria-labelledby="sig-story" className="rounded-2xl border border-sky-400/40 bg-[#0b1026] p-3 sm:p-4">
                            <h2 id="sig-story" className="text-xs font-semibold uppercase tracking-wide text-sky-200">
                                ❄️ {t('signals.story.name')} · {t('signals.story.label')}
                            </h2>
                            <StoryMap now={now} label={t('signals.story.map')} name={t('signals.story.name')} fiction={t('signals.story.label')} />
                            <p className="text-[11px] text-slate-400">{t('signals.story.map')}</p>
                            <details className="mt-1 text-xs text-slate-300">
                                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-sky-200">{t('signals.sources')}</summary>
                                <p>{t('signals.story.note')}</p>
                            </details>
                        </section>
                    ) : null}

                    {failed ? (
                        <div className="rounded-2xl border border-border_detail p-4 text-sm text-color_text">
                            <p>{t('signals.unavailable')}</p>
                            <button type="button" onClick={retry} className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                                {t('signals.retry')}
                            </button>
                        </div>
                    ) : view && !view.signedIn ? (
                        <div className="rounded-2xl border border-border_detail p-4 text-sm text-color_text">
                            <p>{t('signals.signIn')}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                <Link href="/auth/sign-in" className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 font-semibold text-white hover:opacity-90 dark:text-background">
                                    {t('signals.signInCta')}
                                </Link>
                                <Link href="/" className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                                    🎮 {t('signals.play')}
                                </Link>
                            </div>
                        </div>
                    ) : view && view.groups.length === 0 ? (
                        <div className="rounded-2xl border border-border_detail p-4 text-sm text-color_text">
                            <p>{t('signals.noGroup')}</p>
                            <Link href="/friends" className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                                👥 {t('signals.makeGroup')}
                            </Link>
                        </div>
                    ) : null}

                    {letterCount(letters) === 4 ? (
                        <section className="rounded-2xl border border-amber-400 bg-amber-400/10 p-4">
                            <h2 className="font-bold text-color_text">🏅 {t('signals.done.title')}</h2>
                            <p className="mt-1 text-sm text-color_text">{t('signals.done.body')}</p>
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
                        ordered.map((c) => <ChapterCard key={c.n} chapter={c} now={now} view={view} letters={letters} t={t} locale={locale} onShare={setSharing} />)
                    )}

                    {now !== null && now >= storyEnd(5) ? (
                        <section aria-labelledby="sig-end" className="rounded-2xl border border-sky-400/50 bg-sky-500/10 p-5">
                            <h2 id="sig-end" className="text-lg font-bold text-color_text">
                                ☄️ {t('signals.story.name')} <span className="ms-1 rounded bg-amber-300 px-1.5 py-0.5 align-middle text-[11px] font-bold uppercase text-stone-900">{t('signals.story.label')}</span>
                            </h2>
                            <p className="mt-1 text-sm text-color_text">{t('signals.story.end')}</p>
                        </section>
                    ) : null}

                    {now !== null && tet && tetTeaser(now, letters) ? (
                        <section aria-labelledby="sig-next" className="rounded-2xl bg-gradient-to-br from-red-800 via-red-900 to-amber-800 p-5 text-white">
                            <h2 id="sig-next" className="text-lg font-bold">
                                🌸 {t('signals.next.title')}
                            </h2>
                            <p className="mt-1 text-sm text-amber-50">{t('signals.next.body', { time: tet.at ? vnText(tet.at, locale) : '' })}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <Link href={TET_EVENT_PATH} className="inline-flex min-h-11 items-center rounded-lg bg-amber-300 px-4 text-sm font-semibold text-stone-900 hover:opacity-90">
                                    {t('signals.next.open')} ›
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

                    <section aria-labelledby="sig-src" className="rounded-2xl border border-border_detail p-4 text-xs text-color_text_sec">
                        <h2 id="sig-src" className="font-semibold uppercase tracking-wide">
                            {t('signals.sources')}
                        </h2>
                        <p className="mt-1">{t('signals.sources.body')}</p>
                    </section>
                </div>
            </div>
            {sharing ? (
                <ShareSheet
                    target={{ kind: 'SIGNAL', score: sharing.n, text: t('signals.shareText', { word: sharing.word }), title: `${t('signals.title')} · ${sharing.word}` }}
                    surface="four-signals"
                    onClose={() => setSharing(null)}
                />
            ) : null}
        </div>
    );
}
