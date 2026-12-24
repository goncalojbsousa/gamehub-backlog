'use client';

/**
 * D3 · `/me/time`: minutes played today per game and in total, and the last
 * 7 days, each with the games played that day (tap a day or its bar). Signed-in: every device of the account (server). Guests and offline:
 * this device (IndexedDB); the larger number wins when both are known.
 * Accounts can also change their birth year here (once per 30 days).
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { readDay } from '@/src/lib/player/record';
import { vnDay } from '@/src/lib/player/ids';
import { DAY_LIMIT_MS, GAME_LIMIT_MS, isMinor, pickerYears } from '@/src/lib/player/age';
import { DayGoal, useDayGoal } from './day-goal';
import Link from '@/src/components/locale-link';
import { playPath } from '@/src/data/play-path';
import type { OwnGameCard } from '@/src/data/own-game-rules';
import { QUICK_GAME } from '@/src/data/own-game-picks';
import { gameTitle } from '@/src/data/playcombo';
import { safeReturnPath } from '@/src/lib/auth/safeReturnPath';

interface Report {
    birthYear: number | null;
    minor: boolean;
    pendingBirthYear: number | null;
    dayLimitMs?: number;
    today: { day: string; games: { gameSlug: string; title: string; ms: number }[] };
    history: { day: string; ms: number; games?: { gameSlug: string; title: string; ms: number }[] }[];
}

const minutes = (ms: number) => Math.round(ms / 60_000);

function lastDays(n: number): string[] {
    const out: string[] = [];
    for (let i = n - 1; i >= 0; i--) out.push(vnDay(new Date(Date.now() - i * 86_400_000)));
    return out;
}

/** `quick`: QUICK_GAME, from the server (ownGameCards). */
export function MyTimeView({ quick }: { quick: OwnGameCard | undefined }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [server, setServer] = useState<Report | null>(null);
    const [local, setLocal] = useState<{ days: Record<string, { ms: number; games: Record<string, number> }> } | null>(null);
    const [openDay, setOpenDay] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!identity) return;
        const days = lastDays(7);
        const rows = await Promise.all(days.map((d) => readDay(identity.playerId, d).catch(() => null)));
        setLocal({
            days: Object.fromEntries(days.map((d, i) => [d, { ms: rows[i]?.playMs ?? 0, games: { ...(rows[i]?.gameMs ?? {}) } }])),
        });
        if (identity.ephemeral || (identity.kind === 'guest' && !identity.registered)) return;
        try {
            const res = await fetch('/api/player/time?days=7', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' });
            if (res.ok) setServer(await res.json());
        } catch {
            /* offline */
        }
    }, [identity]);

    useEffect(() => {
        void load();
    }, [load]);

    const view = useMemo(() => {
        const todayKey = lastDays(1)[0];
        const titles = new Map<string, string>();
        for (const h of server?.history ?? []) for (const g of h.games ?? []) titles.set(g.gameSlug, g.title);
        for (const g of server?.today.games ?? []) titles.set(g.gameSlug, g.title);
        /** One day's games: this device and the server merged, the larger number wins; under 30 s is left out. */
        const gamesOf = (d: string) => {
            const games = new Map<string, number>();
            for (const [slug, ms] of Object.entries(local?.days[d]?.games ?? {})) games.set(slug, ms);
            const fromServer = d === todayKey ? server?.today.games : server?.history.find((h) => h.day === d)?.games;
            for (const g of fromServer ?? []) games.set(g.gameSlug, Math.max(games.get(g.gameSlug) ?? 0, g.ms));
            return [...games.entries()]
                .filter(([, ms]) => ms >= 30_000)
                .map(([slug, ms]) => ({ slug, ms, title: titles.get(slug) ?? slug }))
                .sort((a, b) => b.ms - a.ms);
        };
        const days = lastDays(7).map((d) => ({
            day: d,
            ms: Math.max(local?.days[d]?.ms ?? 0, server?.history.find((h) => h.day === d)?.ms ?? 0),
            games: gamesOf(d),
        }));
        return { list: days[days.length - 1]?.games ?? [], days, total: days[days.length - 1]?.ms ?? 0 };
    }, [local, server]);

    const minor = server?.minor ?? player?.progress?.age?.minor ?? false;
    const [goal, setGoal] = useDayGoal();
    const dayLimit = server?.dayLimitMs ?? player?.progress?.age?.dayLimitMs ?? DAY_LIMIT_MS;
    const maxDay = Math.max(DAY_LIMIT_MS / 3, ...view.days.map((d) => d.ms));
    const weekday = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { weekday: 'short' });
    const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
    const showDay = (d: string) => {
        setOpenDay(d);
        requestAnimationFrame(() => document.getElementById(`time-day-${d}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    };

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('time.title')}</h1>
            <p className="mt-2 text-sm text-color_text_sec">
                {identity?.kind === 'account' ? t('time.allDevices') : t('time.thisDevice')}
            </p>
            {/* S13 · Phones: today, then the goal (one thing to do now), then the week. Laptops: goal beside. */}
            <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
            <div className="contents lg:block lg:min-w-0">

            <section aria-labelledby="time-today" className="order-1 mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                <h2 id="time-today" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('time.today')}</h2>
                <p className="mt-2 text-3xl font-bold text-color_text">
                    {t('time.minutes', { n: minutes(view.total) })}
                    {minor ? <span className="ml-2 text-base font-normal text-color_text_sec">/ {t('time.minutes', { n: minutes(dayLimit) })}</span> : null}
                </p>
                {minor ? <Bar value={view.total} max={dayLimit} limit /> : null}
                {!minor && goal ? (
                    <>
                        <p className="mt-1 text-xs text-color_text_sec">{t('s13.time.ofGoal', { n: goal })}</p>
                        <Bar value={view.total} max={goal * 60_000} />
                    </>
                ) : null}
                {view.list.length === 0 ? (
                    <>
                        <p className="mt-4 text-sm text-color_text_sec">{t('time.none')}</p>
                        {/* S13 · A short round to start the day's count. */}
                        <Link href={playPath(QUICK_GAME)} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent hover:underline">
                            ▶ {t('s13.play', { game: gameTitle(quick ?? { id: QUICK_GAME, title: '' }, t) })}
                        </Link>
                    </>
                ) : null}
                <ul className="mt-4 space-y-3">
                    {view.list.map((g) => (
                        <li key={g.slug}>
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="truncate font-medium text-color_text">{g.title}</span>
                                <span className="shrink-0 text-color_text_sec">
                                    {t('time.minutes', { n: minutes(g.ms) })}
                                    {minor ? ` / ${minutes(GAME_LIMIT_MS)}` : ''}
                                </span>
                            </div>
                            <Bar value={g.ms} max={minor ? GAME_LIMIT_MS : Math.max(view.list[0]?.ms ?? 1, 1)} limit={minor} />
                        </li>
                    ))}
                </ul>
                {minor ? <p className="mt-4 text-xs text-color_text_sec">{t('time.minorRule')}</p> : null}
            </section>

            <section aria-labelledby="time-week" className="order-3 mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                <h2 id="time-week" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('time.week')}</h2>
                <ol className="mt-4 flex h-40 items-end gap-2" aria-label={t('time.week')}>
                    {view.days.map((d) => (
                        <li key={d.day} className="flex h-full flex-1">
                            <button
                                type="button"
                                onClick={() => showDay(d.day)}
                                aria-label={`${dayLabel(d.day)}: ${t('time.minutes', { n: minutes(d.ms) })}`}
                                aria-controls={`time-day-${d.day}`}
                                className={`flex h-full w-full flex-col items-center justify-end gap-1 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent ${openDay === d.day ? 'bg-color_main' : ''}`}
                            >
                                <span className="text-xs text-color_text_sec">{minutes(d.ms)}</span>
                                <span
                                    className="w-full rounded-t bg-color_accent"
                                    style={{ height: `${Math.max(2, (d.ms / maxDay) * 100)}%`, opacity: d.ms ? 1 : 0.25 }}
                                />
                                <span className={`text-xs ${openDay === d.day ? 'font-semibold text-color_text' : 'text-color_text_sec'}`}>{weekday(d.day)}</span>
                            </button>
                        </li>
                    ))}
                </ol>
                <p className="mt-4 text-xs text-color_text_sec">{t('time.weekHint')}</p>
                <ul className="mt-2 divide-y divide-border_detail">
                    {[...view.days].reverse().map((d) => (
                        <li key={d.day} id={`time-day-${d.day}`} className="scroll-mt-28">
                            {d.games.length === 0 ? (
                                <div className="flex min-h-11 items-center justify-between gap-3 text-sm">
                                    <span className="text-color_text">{dayLabel(d.day)}</span>
                                    <span className="text-color_text_sec">{d.ms >= 60_000 ? t('time.minutes', { n: minutes(d.ms) }) : t('time.noPlay')}</span>
                                </div>
                            ) : (
                                <details open={openDay === d.day} onToggle={(e) => {
                                    const open = e.currentTarget.open;
                                    setOpenDay((cur) => (open ? d.day : cur === d.day ? null : cur));
                                }}>
                                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm [&::-webkit-details-marker]:hidden">
                                        <span className="font-medium text-color_text">{dayLabel(d.day)}</span>
                                        <span className="flex items-center gap-2 text-color_text_sec">
                                            {t('time.minutes', { n: minutes(d.ms) })}
                                            <span aria-hidden className={`transition-transform ${openDay === d.day ? 'rotate-90' : ''}`}>›</span>
                                        </span>
                                    </summary>
                                    <ul className="space-y-3 pb-4 pt-1">
                                        {d.games.map((g) => (
                                            <li key={g.slug}>
                                                <div className="flex items-center justify-between gap-3 text-sm">
                                                    <span className="truncate text-color_text">{g.title}</span>
                                                    <span className="shrink-0 text-color_text_sec">{t('time.minutes', { n: minutes(g.ms) })}</span>
                                                </div>
                                                <Bar value={g.ms} max={Math.max(d.games[0]?.ms ?? 1, 1)} />
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            )}
                        </li>
                    ))}
                </ul>
            </section>

            </div>
            <aside className="contents lg:block lg:min-w-0">
                <div className="order-2">
                    <DayGoal goal={goal} onChange={setGoal} played={view.total} />
                </div>
                {identity?.kind === 'account' && server ? (
                    <div className="order-4">
                        <BirthYearEditor current={server.birthYear} pending={server.pendingBirthYear} onSaved={() => void Promise.all([load(), player?.refresh()])} />
                        <BackTo show={server.birthYear !== null} />
                    </div>
                ) : null}
            </aside>
            </div>
        </div>
    );
}

/** `limit`: the bar is a time limit (under 18), so it turns amber near it and red at it; otherwise it only compares games. */
function Bar({ value, max, limit = false }: { value: number; max: number; limit?: boolean }) {
    const pct = Math.min(100, (value / max) * 100);
    return (
        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-color_main" aria-hidden>
            <div className={`h-full rounded-full ${limit && pct >= 100 ? 'bg-red-500' : limit && pct >= 83 ? 'bg-amber-500' : 'bg-color_accent'}`} style={{ width: `${pct}%` }} />
        </div>
    );
}

/**
 * N18 · A page that sent the visitor here for their birth year (`?next=/studio?join=…`) gets them
 * back once it is known, invite code and all. Only a path on this site is followed.
 */
function BackTo({ show }: { show: boolean }) {
    const { t } = useLanguage();
    const [next, setNext] = useState('');
    useEffect(() => {
        setNext(safeReturnPath(new URLSearchParams(window.location.search).get('next'), ''));
    }, []);
    if (!show || !next) return null;
    return (
        <Link href={next} className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background">
            {t('age.backToPage')} →
        </Link>
    );
}

function BirthYearEditor({ current, pending, onSaved }: { current: number | null; pending: number | null; onSaved: () => void }) {
    const { t, locale } = useLanguage();
    const years = useMemo(() => pickerYears(), []);
    const [year, setYear] = useState(current ? String(current) : '');
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const save = async () => {
        setBusy(true);
        setMessage(null);
        try {
            const res = await fetch('/api/player/birth-year', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ birthYear: Number(year) }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.status === 202) setMessage(t('age.pendingAdmin'));
            else if (res.status === 409 && data.retryAt) setMessage(t('age.tooSoon', { date: new Date(data.retryAt).toLocaleDateString(locale) }));
            else if (!res.ok) setMessage(t('age.failed'));
            else setMessage(t('age.saved'));
            onSaved();
        } catch {
            setMessage(t('age.failed'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="time-age" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
            <h2 id="time-age" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('age.yearLabel')}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
                <select
                    aria-label={t('age.yearLabel')}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="rounded-lg border border-border_detail bg-color_main px-3 py-2 text-color_text"
                >
                    <option value="" disabled>{t('age.pick')}</option>
                    {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
                <button
                    type="button"
                    disabled={busy || !year || Number(year) === current}
                    onClick={() => void save()}
                    className="rounded-lg bg-color_accent px-4 py-2 text-sm font-semibold text-white dark:text-background disabled:opacity-50"
                >
                    {t('age.save')}
                </button>
            </div>
            {pending ? <p className="mt-3 text-sm text-color_text_sec">{t('age.pendingYear', { year: pending })}</p> : null}
            {message ? <p role="status" className="mt-3 text-sm text-color_text">{message}</p> : null}
            <p className="mt-3 text-xs text-color_text_sec">
                {t('age.changeRule')}
                {current && isMinor(current) ? ` ${t('age.adminRule')}` : ''}
            </p>
        </section>
    );
}
