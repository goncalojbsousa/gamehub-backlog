'use client';

/**
 * Hộ chiếu Game9K: the little book (doc 136). Cover, games, journey, Chip's postcards, Garage.
 * A phone turns one page at a time (swipe or buttons); from `lg` the open book shows two pages and the
 * arrow keys turn them. Paper and leather keep their own colours on a dark page, like a real object;
 * sizes inside a page are shares of its width (cqw), never under 12px for words that matter.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from '@/src/components/locale-link';
import { Vehicle, type VehicleId } from '@/src/components/chip/vehicle';
import { StageDisc } from '@/src/components/journey/hub/stage-disc';
import { GameCover } from '@/src/components/play/game-cover';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { playPath } from '@/src/data/play-path';
import { ITEM_BY_ID } from '@/src/lib/chip-items/catalog';
import { NO_PAINT } from '@/src/lib/chip-items/paint';
import { levelTitleKey, MAX_LEVEL } from '@/src/lib/gamification/rules';
import { STAGES } from '@/src/lib/journey/stages';
import { OgLogo } from '@/src/lib/og/logo';
import { MarkStamp } from '@/src/components/marks/mark-stamp';
import type { YearPassport } from '@/src/lib/year-passport/window';
import { put, usePassportCopy, type PassportCopy } from './copy';

const ART = '/brand/chip-items';
const PAGES = 6;
/** Shorter than this the finger was tapping or scrolling, not turning a page. */
const SWIPE_PX = 45;

interface PageProps {
    p: YearPassport;
    c: PassportCopy;
    fmt: (n: number) => string;
}

function Chip({ layers, className = '' }: { layers: string[]; className?: string }) {
    return (
        <span aria-hidden className={`relative block aspect-[196/206] ${className}`}>
            {layers.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element -- static SVG layers, nothing to optimise
                <img key={f} src={`${ART}/${f}`} alt="" width={196} height={206} decoding="async" className="absolute inset-0 h-full w-full" />
            ))}
        </span>
    );
}

function Star({ on, className = '' }: { on: boolean; className?: string }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden className={className}>
            <path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6-2.6 7.9-2.6-7.9L1.5 12l7.9-2.6z" fill={on ? '#FBBF24' : 'none'} stroke="#FBBF24" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
    );
}

/** A rubber stamp: a number in a ring, a little crooked. */
function Stamp({ value, label, tilt, tone }: { value: string; label: string; tilt: string; tone: string }) {
    return (
        <div className={`flex aspect-square w-[37cqw] flex-col items-center justify-center rounded-full border-[3px] border-double p-[2cqw] text-center ${tilt} ${tone}`}>
            <span className="text-[11cqw] font-black leading-none tabular-nums">{value}</span>
            <span className="mt-1 text-[max(12px,3.5cqw)] font-semibold leading-tight">{label}</span>
        </div>
    );
}

function Paper({ title, n, year, side, children }: { title: string; n: number; year: number; side: 'left' | 'right'; children: ReactNode }) {
    return (
        <section className={`year-passport-paper flex min-h-[140cqw] flex-col p-[6cqw] text-[#7C2D12] ${side === 'left' ? 'rounded-l-2xl rounded-r-md' : 'rounded-l-md rounded-r-2xl'}`}>
            <h2 className="flex items-baseline justify-between gap-2 border-b border-[#7C2D12]/25 pb-[2cqw] text-[max(17px,5.6cqw)] font-bold leading-tight">
                {title}
                <span className="text-[max(12px,3.4cqw)] font-semibold tabular-nums text-[#9A3412]">{year}</span>
            </h2>
            <div className="flex flex-1 flex-col pt-[4cqw]">{children}</div>
            {/* The line a passport reader reads: the site, the year, the page. Decoration only. */}
            <p aria-hidden className="mt-[3cqw] overflow-hidden whitespace-nowrap font-mono text-[3.1cqw] tracking-[0.12em] text-[#7C2D12]/55">
                G9K&lt;&lt;GAME9K&lt;&lt;{year}&lt;&lt;0{n}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
            </p>
        </section>
    );
}

function Cover({ p, c, name }: PageProps & { name: string | null }) {
    const { t } = useLanguage();
    const last = p.planets.length ? STAGES[p.planets[p.planets.length - 1] - 1] : null;
    return (
        <section style={{ borderLeftWidth: '4cqw' }} className="year-passport-leather relative flex min-h-[140cqw] flex-col items-center justify-between rounded-l-md rounded-r-2xl px-[8cqw] py-[9cqw] text-center text-[#FBBF24]">
            <span aria-hidden className="pointer-events-none absolute inset-[3.5cqw] left-[7cqw] rounded-xl border border-[#FBBF24]/50" />
            <div className="flex flex-col items-center">
                <span aria-hidden className="block"><OgLogo height={34} /></span>
                <h2 className="mt-[3cqw] text-[7.4cqw] font-bold uppercase leading-tight tracking-[0.12em]">{c.passport}</h2>
            </div>
            <div className="relative w-[56cqw]">
                <div className="flex aspect-square items-center justify-center rounded-full border-2 border-[#FBBF24] bg-white/10">
                    <Chip layers={p.garage.chip} className="w-[78%]" />
                </div>
                {/* Stickers: the last body collected, and the 9KShip star. */}
                {last ? (
                    <span className="absolute -right-[7cqw] top-0 flex rotate-12 rounded-full bg-white p-[1cqw] shadow-md">
                        <StageDisc id={last.id} className="block h-[13cqw] w-[13cqw]" />
                    </span>
                ) : null}
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                <img src={`${ART}/decal-ship-icon.svg`} alt="" width={64} height={64} className="absolute -left-[8cqw] bottom-0 w-[17cqw] -rotate-12 rounded-full bg-white p-[1cqw] shadow-md" />
            </div>
            <div>
                <p className="text-[15cqw] font-black leading-none tabular-nums">{p.year}</p>
                <p className="mt-[2.5cqw] text-[max(14px,4.8cqw)] font-semibold text-[#FFF7ED]">{t('level.pair', { level: p.level, title: t(levelTitleKey(p.level)) })}</p>
                <p aria-hidden className="mt-[1.5cqw] flex justify-center gap-[1cqw]">
                    {Array.from({ length: MAX_LEVEL }, (_, i) => <Star key={i} on={i < p.level} className="h-[4.4cqw] w-[4.4cqw]" />)}
                </p>
                {name ? <p data-clarity-mask="true" className="mt-[2cqw] break-words text-[max(14px,4.6cqw)] text-[#FFF7ED]">{name}</p> : null}
            </div>
        </section>
    );
}

function Games({ p, c, fmt }: PageProps) {
    const [first, ...rest] = p.topGames;
    if (!first) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-[4cqw] text-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                <img src="/brand/chip-fox/chip-point.svg" alt="" width={400} height={400} className="w-[52cqw]" />
                <p className="text-[max(14px,4.4cqw)]">{c.games.empty}</p>
            </div>
        );
    }
    return (
        <>
            <Link href={playPath(first.slug)} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]">
                <span className="relative block -rotate-1 bg-white p-[2cqw] shadow-md">
                    <GameCover title={first.title} src={first.image} width={400} height={300} decoding="async" className="aspect-[9/4] w-full object-cover" />
                    <span className="absolute -top-[2.5cqw] left-1/2 h-[5cqw] w-[24cqw] -translate-x-1/2 rotate-2 bg-[#FBBF24]/70" aria-hidden />
                </span>
                <span className="mt-[2.5cqw] block text-[max(12px,3.5cqw)] font-semibold text-[#9A3412]">{c.games.most}</span>
                <span className="block text-[max(17px,5.8cqw)] font-bold leading-tight group-hover:underline">{first.title}</span>
            </Link>
            <p className="mt-[1cqw] text-[max(13px,3.9cqw)] tabular-nums">
                {first.rounds ? put(c.games.rounds, { n: fmt(first.rounds) }) : c.games.played}
                {first.best ? <> · <strong>{put(c.games.best, { n: fmt(first.best) })}</strong></> : null}
            </p>
            {rest.length ? (
                <ul className="mt-[2cqw] divide-y divide-[#7C2D12]/20 border-y border-[#7C2D12]/20">
                    {rest.map((g) => (
                        <li key={g.slug}>
                            <Link href={playPath(g.slug)} className="flex min-h-11 items-center gap-[3cqw] py-[1.5cqw] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C2410C]">
                                <GameCover title={g.title} src={g.image} width={80} height={60} loading="lazy" decoding="async" className="h-[10cqw] w-[13cqw] flex-none rounded object-cover" />
                                <span className="min-w-0 flex-1 truncate text-[max(14px,4.2cqw)] font-semibold">{g.title}</span>
                                <span className="flex-none text-[max(12px,3.6cqw)] tabular-nums">{g.rounds ? put(c.games.rounds, { n: fmt(g.rounds) }) : c.games.played}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : null}
            <div className="mt-auto pt-[3cqw] text-[max(13px,3.8cqw)] leading-snug tabular-nums">
                {p.latest ? (
                    <Link href={playPath(p.latest.slug)} className="flex min-h-11 items-center gap-[2cqw] font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C2410C]">
                        <span className="flex-none text-[#9A3412]">{c.games.latest}</span>
                        <span className="min-w-0 truncate">{p.latest.title}</span>
                    </Link>
                ) : null}
                <p>{put(c.games.summary, { games: fmt(p.gamesPlayed), rounds: fmt(p.rounds), days: fmt(p.daysPlayed) })}</p>
                {p.records ? <p className="font-semibold text-[#C2410C]">{put(c.games.records, { n: fmt(p.records) })}</p> : null}
            </div>
        </>
    );
}

function Trip({ p, c, fmt }: PageProps) {
    const { t } = useLanguage();
    const stamps = p.challengeDays > 0 || p.longestStreak > 0;
    return (
        <>
            <p className="text-[max(13px,4cqw)] font-semibold">{put(c.trip.planets, { n: p.planets.length, total: STAGES.length })}</p>
            <ol className="mt-[3cqw] grid grid-cols-5 gap-x-[1.5cqw] gap-y-[3cqw]">
                {STAGES.map((s) => {
                    const done = p.planets.includes(s.n);
                    return (
                        <li key={s.id} className="flex min-w-0 flex-col items-center text-center">
                            <span className={`flex rounded-full p-[1cqw] ${done ? 'bg-[#1E1B4B] ring-2 ring-[#C2410C]' : 'border border-dashed border-[#7C2D12]/40'}`}>
                                <StageDisc id={s.id} className="block h-[10.5cqw] w-[10.5cqw]" dim={!done} />
                            </span>
                            <span className={done ? 'mt-1 text-[max(10px,2.9cqw)] font-bold leading-tight' : 'sr-only'}>{t(`j3.stage.${s.id}` as TranslationKey)}</span>
                        </li>
                    );
                })}
            </ol>
            <div className="mt-auto flex items-center justify-around pt-[4cqw]">
                {p.challengeDays > 0 ? <Stamp value={fmt(p.challengeDays)} label={c.trip.challenge} tilt="-rotate-6" tone="border-[#1D4ED8] text-[#1D4ED8]" /> : null}
                {p.longestStreak > 0 ? <Stamp value={fmt(p.longestStreak)} label={c.trip.streak} tilt="rotate-6" tone="border-[#C2410C] text-[#C2410C]" /> : null}
                {stamps ? null : (
                    <p className="text-center text-[max(14px,4.2cqw)]">
                        {c.trip.empty}
                        <Link href="/daily" className="mt-1 flex min-h-11 items-center justify-center font-semibold underline">{c.trip.daily}</Link>
                    </p>
                )}
            </div>
        </>
    );
}

function Postcards({ p, c }: PageProps) {
    if (p.postcards.length) {
        return (
            <ul className="grid flex-1 grid-cols-2 content-start gap-[4cqw]">
                {p.postcards.map((card, i) => (
                    <li key={card.slug} className={`bg-[#FFFDF7] p-[2cqw] shadow-md ${i % 2 ? 'rotate-2' : '-rotate-2'}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                        <img src={card.image} alt="" width={600} height={400} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
                    </li>
                ))}
            </ul>
        );
    }
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-[6cqw] text-center">
            {/* The place kept for them (doc 129): photo corners around an empty card, and Chip waving beside it. */}
            <div className="relative aspect-[3/2] w-[74cqw] -rotate-2 border-2 border-dashed border-[#7C2D12]/40 bg-[#FFFDF7]/70">
                <span aria-hidden className="absolute right-[4cqw] top-[4cqw] h-[13cqw] w-[11cqw] border-2 border-dotted border-[#7C2D12]/50" />
                <span aria-hidden className="absolute bottom-[8cqw] right-[4cqw] h-px w-[24cqw] bg-[#7C2D12]/30" />
                <span aria-hidden className="absolute bottom-[13cqw] right-[4cqw] h-px w-[24cqw] bg-[#7C2D12]/30" />
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                <img src="/brand/chip-fox/chip-wave.svg" alt="" width={400} height={400} loading="lazy" className="absolute -bottom-[4cqw] left-[3cqw] w-[36cqw] rotate-2" />
            </div>
            <p className="max-w-[70cqw] text-[max(14px,4.4cqw)]">{c.cards.empty}</p>
        </div>
    );
}

/** Dấu ấn 9K (doc 143): the season's attendance stamps, earned or still to go. */
function Marks({ p, c, fmt }: PageProps) {
    if (p.marks.length === 0) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-[6cqw] text-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                <img src="/brand/chip-fox/chip-wave.svg" alt="" width={400} height={400} loading="lazy" className="w-[52cqw]" />
                <p className="max-w-[76cqw] text-[max(14px,4.4cqw)]">{c.marks.empty}</p>
            </div>
        );
    }
    return (
        <>
            <ul className="grid flex-1 grid-cols-2 content-start gap-[5cqw]">
                {p.marks.map((m) => (
                    <li key={m.id} className="flex min-w-0 flex-col items-center gap-[2.5cqw]">
                        <span className="block w-[86%]">
                            <MarkStamp mark={m} />
                        </span>
                        <span className="text-center text-[max(12px,3.8cqw)] font-semibold tabular-nums">
                            {m.id === 'astroThere' ? put(c.marks.times, { n: fmt(m.value) }) : put(c.marks.days, { have: fmt(m.value), target: fmt(m.target) })}
                        </span>
                    </li>
                ))}
            </ul>
            <p className="pt-[3cqw] text-center text-[max(13px,3.8cqw)] leading-snug text-[#9A3412]">
                {c.marks.note}{' '}
                <Link href="/me/marks/claim" className="font-semibold underline underline-offset-4 hover:opacity-80">
                    {c.marks.claimHint} →
                </Link>
            </p>
        </>
    );
}

function Garage({ p, c }: PageProps) {
    const g = p.garage;
    const parts = g.parts.flatMap((id) => ITEM_BY_ID.get(id) ?? []);
    return (
        <>
            <div className="grid flex-1 grid-cols-2 items-end gap-[2cqw] rounded-xl bg-gradient-to-b from-sky-100 to-sky-50 p-[3cqw]">
                <Chip layers={g.chip} className="w-full" />
                <Vehicle id={g.vehicle as VehicleId} paint={g.paint} parts={parts} decal={g.decal} hullBuilt={g.hullBuilt} book={NO_PAINT} />
            </div>
            {g.shelf.length ? (
                <ul className="flex justify-center gap-[4cqw] rounded-b border-b-[6px] border-[#B45309] pt-[4cqw]">
                    {g.shelf.map((id) => (
                        <li key={id}>
                            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
                            <img src={`${ART}/${id}-icon.svg`} alt="" width={64} height={64} className="w-[14cqw]" />
                        </li>
                    ))}
                </ul>
            ) : null}
            <p className="pt-[4cqw] text-[max(14px,4.2cqw)] font-semibold tabular-nums">{put(c.garage.owned, { have: g.owned, total: g.total })}</p>
        </>
    );
}

/** The two pages an open book shows, by its first one; the closed cover stands alone. */
const spreadOf = (at: number) => (at === 0 ? 0 : at % 2 ? at : at - 1);

export function PassportBook({ passport: p, name }: { passport: YearPassport; name: string | null }) {
    const c = usePassportCopy();
    const { locale } = useLanguage();
    const fmt = useCallback((n: number) => n.toLocaleString(locale), [locale]);
    const [at, setAt] = useState(0);
    const [turn, setTurn] = useState<'next' | 'prev' | null>(null);
    const [wide, setWide] = useState(false);
    const touch = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const q = window.matchMedia('(min-width: 1024px)');
        const read = () => setWide(q.matches);
        read();
        q.addEventListener('change', read);
        return () => q.removeEventListener('change', read);
    }, []);

    const first = wide ? spreadOf(at) : at;
    const shown = wide && first > 0 ? [first, first + 1].filter((n) => n < PAGES) : [first];
    const back = wide ? (first <= 1 ? 0 : first - 2) : at - 1;
    const forward = wide ? (first === 0 ? 1 : first + 2) : at + 1;
    const canBack = first > 0;
    const canForward = forward < PAGES;
    const go = useCallback((to: number, how: 'next' | 'prev') => {
        setTurn(how);
        setAt(to);
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector('[aria-modal="true"]')) return;
            if (e.target instanceof HTMLElement && e.target.closest('input, select, textarea, [contenteditable]')) return;
            if (e.key === 'ArrowRight' && canForward) go(forward, 'next');
            if (e.key === 'ArrowLeft' && canBack) go(back, 'prev');
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [back, canBack, canForward, forward, go]);

    const props = { p, c, fmt };
    const titles = [c.passport, c.games.title, c.trip.title, c.marks.title, c.cards.title, c.garage.title];
    const draw = (n: number) => {
        if (n === 0) return <Cover {...props} name={name} />;
        const Body = [Games, Trip, Marks, Postcards, Garage][n - 1];
        return (
            <Paper title={titles[n]} n={n} year={p.year} side={wide && n % 2 ? 'left' : 'right'}>
                <Body {...props} />
            </Paper>
        );
    };
    const arrow = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-3 text-lg text-color_text hover:bg-color_hover disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';

    return (
        <div data-testid="year-passport" className="min-w-0" dir="ltr">
            <div
                role="group"
                aria-roledescription={c.passport}
                aria-label={put(c.title, { year: p.year })}
                className={`relative mx-auto [perspective:1600px] [touch-action:pan-y] ${wide && first > 0 ? 'w-full max-w-[54rem]' : 'w-[min(84%,21rem)] sm:w-[24rem] lg:w-[27rem]'}`}
                onTouchStart={(e) => {
                    touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
                }}
                onTouchEnd={(e) => {
                    const from = touch.current;
                    touch.current = null;
                    if (!from) return;
                    const dx = e.changedTouches[0].clientX - from.x;
                    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < 1.5 * Math.abs(e.changedTouches[0].clientY - from.y)) return;
                    if (dx < 0 && canForward) go(forward, 'next');
                    if (dx > 0 && canBack) go(back, 'prev');
                }}
            >
                {/* A postcard looks out of the edge of the book. */}
                <span aria-hidden className="absolute -right-5 top-[18%] block aspect-[3/2] w-2/5 rotate-6 rounded-sm border-[5px] border-[#FFFDF7] bg-gradient-to-b from-[#A9DBEE] via-[#FDF3DC] to-[#5DB3B0] shadow-md" />
                <div key={first} className={`relative flex ${turn ? `year-passport-${turn}` : ''}`}>
                    {shown.map((n) => (
                        <div key={n} className="@container min-w-0 flex-1 *:h-full">
                            {draw(n)}
                        </div>
                    ))}
                    {/* The last page has no partner: a blank sheet holds the right half, so it stays half a book wide.
                        Page sizes are cqw, so a page alone in the open book would draw everything twice as large. */}
                    {wide && first > 0 && shown.length === 1 ? (
                        <div aria-hidden data-testid="year-passport-blank" className="year-passport-paper min-w-0 flex-1 rounded-l-md rounded-r-2xl" />
                    ) : null}
                </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-3">
                <button type="button" className={arrow} disabled={!canBack} aria-label={c.prev} onClick={() => go(back, 'prev')}>‹</button>
                {first === 0 ? (
                    <button
                        type="button"
                        onClick={() => go(forward, 'next')}
                        className="inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-5 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                    >
                        {c.open}
                    </button>
                ) : (
                    <p aria-live="polite" className="min-w-28 text-center text-sm tabular-nums text-color_text_sec">
                        {put(c.pageOf, { n: shown.map((n) => n + 1).join('–'), total: PAGES })}
                        <span className="sr-only">: {shown.map((n) => titles[n]).join(', ')}</span>
                    </p>
                )}
                <button type="button" className={arrow} disabled={!canForward} aria-label={c.next} onClick={() => go(forward, 'next')}>›</button>
            </div>
            <p className="mt-1 text-center text-xs text-color_text_sec" dir="auto">{c.hint}</p>
        </div>
    );
}
