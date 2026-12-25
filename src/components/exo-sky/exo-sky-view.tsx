'use client';

/**
 * Bầu trời hành tinh xa (/journey/sky, docs/nghiep-vu/41-bau-troi-hanh-tinh-xa.md): every confirmed
 * planet outside the Solar System from the NASA Exoplanet Archive, appearing year by year.
 *
 * - The data is one small file in public/ (no call to NASA while playing).
 * - The big year, the count and the cards all read one `YearCounts`, so they always agree.
 * - 3D (three.js, loaded here only) on a device that can draw it; the 2D map otherwise.
 * - Challenges are the same for everyone; a completed one is kept on the device and sent through
 *   the outbox as a track event, like the rest of the player's progress. No new table.
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, setMeta } from '@/src/lib/player/record';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import {
    CHALLENGES,
    CHALLENGE_EVENT,
    EXO_DATA_URL,
    EXO_KINDS,
    KIND_COLOR,
    TEMPERATE_TARGET,
    advance,
    busiestYear,
    challengeKey,
    cleanChallenges,
    decode,
    emptyChallenges,
    fmt,
    kelvinToC,
    shownAt,
    yearCounts,
    type ChallengeId,
    type ChallengeState,
    type ExoFile,
    type ExoKind,
    type ExoPlanet,
    type SkyAct,
} from '@/src/lib/exo/sky';
import { ExoSky2d } from './exo-sky-2d';
import { put, useExoSkyCopy, type ExoSkyCopy } from './copy';

const ExoSky3d = dynamic(() => import('./exo-sky-3d'), { ssr: false });

const PICKED_YEAR_KEY = 'exoSky:year';
const STEP_MS = 320;

interface Data {
    planets: ExoPlanet[];
    fetched: string;
}

export function ExoSkyView() {
    const c = useExoSkyCopy();
    const { locale } = useLanguage();
    const player = useOptionalPlayer();
    const playerId = player?.identity?.playerId ?? null;

    const [data, setData] = useState<Data | null>(null);
    const [failed, setFailed] = useState(false);
    const [mode, setMode] = useState<'2d' | '3d' | null>(null);
    const [can3d, setCan3d] = useState(false);
    const [year, setYear] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [focus, setFocus] = useState<ExoKind | null>(null);
    const [selected, setSelected] = useState<number | null>(null);
    const [hovered, setHovered] = useState<number | null>(null);
    const [touched, setTouched] = useState(false);
    const [challenges, setChallenges] = useState<ChallengeState>(emptyChallenges);
    const [pickedYear, setPickedYear] = useState<number | null>(null);
    const [toast, setToast] = useState<string | null>(null);

    const load = useCallback(() => {
        setFailed(false);
        fetch(EXO_DATA_URL)
            .then((r) => (r.ok ? (r.json() as Promise<ExoFile>) : Promise.reject(new Error(String(r.status)))))
            .then((file) => {
                const planets = decode(file);
                setData({ planets, fetched: file.fetched });
                setYear(planets.length ? planets[planets.length - 1].year : 0);
            })
            .catch(() => setFailed(true));
    }, []);

    useEffect(() => {
        load();
        const ok = canRender3d();
        setCan3d(ok);
        setMode(ok ? '3d' : '2d');
        try {
            const y = Number(localStorage.getItem(PICKED_YEAR_KEY));
            if (Number.isInteger(y) && y > 1900) setPickedYear(y);
        } catch {
            /* private mode */
        }
    }, [load]);

    // The challenge state of this player on this device.
    useEffect(() => {
        if (!playerId) return;
        let live = true;
        getMeta<unknown>(challengeKey(playerId))
            .then((raw) => live && setChallenges(cleanChallenges(raw)))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId]);

    const counts = useMemo(() => yearCounts(data?.planets ?? []), [data]);
    const busiest = useMemo(() => busiestYear(counts), [counts]);
    const yearsWithPlanets = useMemo(() => counts.years.filter((_, k) => counts.found[k] > 0), [counts]);

    const state = useRef(challenges);
    state.current = challenges;
    const act = useCallback(
        (a: SkyAct) => {
            if (!counts.years.length) return;
            const { state: next, completed } = advance(state.current, a, { firstYear: counts.first, busiest, pickedYear });
            if (next === state.current || (next.done.length === state.current.done.length && next.temperate.length === state.current.temperate.length)) return;
            state.current = next;
            setChallenges(next);
            if (playerId) void setMeta(challengeKey(playerId), next).catch(() => undefined);
            for (const id of completed) {
                void player?.record({ kind: 'track', name: CHALLENGE_EVENT, props: { id } });
                setToast(put(c.challenges.toast, { name: challengeText(c, id, counts.first, next.temperate.length) }));
            }
        },
        [counts, busiest, pickedYear, playerId, player, c]
    );

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 4500);
        return () => clearTimeout(t);
    }, [toast]);

    // Play: one year after another from the first (or from where the bar is), stop at the last.
    useEffect(() => {
        if (!playing) return;
        const t = setInterval(() => {
            setYear((y) => {
                if (y >= counts.last) {
                    setPlaying(false);
                    return counts.last;
                }
                return y + 1;
            });
        }, STEP_MS);
        return () => clearInterval(t);
    }, [playing, counts.last]);

    const togglePlay = () => {
        setTouched(true);
        if (playing) return setPlaying(false);
        if (year >= counts.last) setYear(counts.first);
        setPlaying(true);
    };

    const setYearByHand = (y: number) => {
        setTouched(true);
        setPlaying(false);
        setYear(y);
        act({ kind: 'year', year: y });
    };

    const onPick = useCallback(
        (i: number | null, tap: boolean) => {
            if (!data) return;
            if (!tap) {
                setHovered(i);
                if (i !== null) act({ kind: 'open', planet: data.planets[i] });
                return;
            }
            setTouched(true);
            setSelected(i);
            setHovered(null);
            if (i !== null) act({ kind: 'open', planet: data.planets[i] });
        },
        [data, act]
    );

    const pickYear = (y: number | null) => {
        setPickedYear(y);
        try {
            if (y === null) localStorage.removeItem(PICKED_YEAR_KEY);
            else localStorage.setItem(PICKED_YEAR_KEY, String(y));
        } catch {
            /* private mode */
        }
    };

    const shown = shownAt(counts, year);
    const foundNow = year >= counts.first && year <= counts.last ? counts.found[year - counts.first] : 0;
    const showing = hovered ?? selected;
    const planet = data && showing !== null ? data.planets[showing] : null;
    const n = (v: number) => v.toLocaleString(locale);

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-4 sm:py-6 lg:px-6 2xl:px-8">
            <nav className="flex flex-wrap items-center gap-x-1 text-sm">
                <Link href="/journey" prefetch={false} className="inline-flex min-h-11 items-center px-1 font-medium text-color_accent hover:underline">
                    ← {c.back}
                </Link>
                <span aria-hidden className="text-color_text_sec">·</span>
                <Link href="/journey/system" prefetch={false} className="inline-flex min-h-11 items-center px-1 font-medium text-color_accent hover:underline">
                    {c.system}
                </Link>
            </nav>
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>

            <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
                <section aria-label={c.title} className="relative min-w-0 overflow-hidden rounded-2xl border border-slate-700/60 bg-[#02040c] text-slate-100">
                    <div className="relative h-[52dvh] min-h-[320px] sm:h-[58dvh] lg:h-[calc(100dvh-15rem)] lg:min-h-[520px]">
                        {/* A light nebula behind the dots (CSS, no picture to load). */}
                        <div
                            aria-hidden
                            className="absolute inset-0"
                            style={{
                                background:
                                    'radial-gradient(60% 45% at 22% 30%, rgba(79,70,229,0.22), transparent 70%), radial-gradient(50% 40% at 78% 70%, rgba(14,165,233,0.16), transparent 70%), radial-gradient(40% 35% at 60% 20%, rgba(236,72,153,0.10), transparent 70%)',
                            }}
                        />
                        {data && mode === '3d' ? (
                            <ExoSky3d
                                planets={data.planets}
                                year={year}
                                focus={focus}
                                selected={selected}
                                onPick={onPick}
                                label={c.scene3d}
                                sunLabel={c.sun}
                                ringLabel={(ly) => put(c.ring, { n: n(ly) })}
                            />
                        ) : null}
                        {data && mode === '2d' ? <ExoSky2d planets={data.planets} year={year} focus={focus} selected={selected} onPick={onPick} label={c.map2d} /> : null}
                        {!data && !failed ? <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-300">{c.loading}</p> : null}
                        {failed ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
                                <p className="text-slate-200">{c.loadError}</p>
                                <button type="button" onClick={load} className="min-h-11 rounded-full bg-color_accent px-5 text-sm font-semibold text-white dark:text-background">
                                    {c.retry}
                                </button>
                            </div>
                        ) : null}

                        {/* The year, large, with its count: read from the same YearCounts as the bars and the card. */}
                        {data ? (
                            <div className="pointer-events-none absolute left-0 top-0 rounded-br-3xl bg-[radial-gradient(120%_120%_at_0%_0%,rgba(2,4,12,0.92)_55%,transparent)] px-3 pb-5 pr-10 pt-3 sm:px-5 sm:pr-14 sm:pt-4" aria-live={playing ? 'off' : 'polite'}>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-300 sm:text-xs">{c.yearLabel}</p>
                                <p className="text-5xl font-bold leading-none tabular-nums text-white drop-shadow sm:text-7xl" data-testid="exo-year">
                                    {year}
                                </p>
                                <p className="mt-1 text-sm text-slate-200">
                                    <span className="font-semibold tabular-nums text-white" data-testid="exo-count">
                                        {n(shown)}
                                    </span>{' '}
                                    {c.known}
                                </p>
                                <p className="text-xs tabular-nums text-slate-300" data-testid="exo-found">
                                    {foundNow ? put(c.foundIn, { n: n(foundNow), year }) : put(c.noneIn, { year })}
                                </p>
                            </div>
                        ) : null}

                        {data && mode && can3d ? (
                            <button
                                type="button"
                                onClick={() => setMode(mode === '3d' ? '2d' : '3d')}
                                className="absolute right-3 top-3 min-h-11 rounded-full border border-slate-500/60 bg-slate-900/70 px-4 text-sm font-semibold text-slate-100 backdrop-blur hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
                            >
                                {mode === '3d' ? c.view2d : c.view3d}
                            </button>
                        ) : null}

                        {/* Phút đầu: one line from Chip, gone once the player has touched the sky or the bar. */}
                        {data && !touched && !planet ? (
                            <p className="pointer-events-none absolute inset-x-3 bottom-3 mx-auto flex max-w-md items-start gap-2 rounded-2xl border border-sky-400/30 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 backdrop-blur sm:bottom-4 lg:bottom-32">
                                <span aria-hidden className="text-lg leading-none">🤖</span>
                                <span>
                                    <b className="text-sky-300">{c.chipName}:</b> {c.chip}
                                </span>
                            </p>
                        ) : null}

                        {/* Phone: the card sits over the bottom of the sky. */}
                        {planet ? (
                            <div className="absolute inset-x-2 bottom-2 lg:hidden">
                                <PlanetCard c={c} p={planet} year={year} locale={locale} onClose={selected !== null ? () => setSelected(null) : undefined} />
                            </div>
                        ) : null}
                    </div>

                    {data ? (
                        <Timeline
                            c={c}
                            counts={counts}
                            year={year}
                            playing={playing}
                            onYear={setYearByHand}
                            onPlay={togglePlay}
                            onAll={() => setYearByHand(counts.last)}
                            hint={mode === '3d' ? c.hint3d : c.hint2d}
                        />
                    ) : null}
                </section>

                <aside className="grid min-w-0 gap-4">
                    <div className="hidden lg:block">
                        {planet ? (
                            <PlanetCard c={c} p={planet} year={year} locale={locale} onClose={selected !== null ? () => setSelected(null) : undefined} />
                        ) : (
                            <p className="rounded-xl border border-border_detail bg-color_sec p-4 text-sm text-color_text_sec">{c.card.empty}</p>
                        )}
                    </div>

                    <section aria-labelledby="exo-challenges" className="rounded-xl border border-border_detail bg-color_sec p-4">
                        <div className="flex items-baseline justify-between gap-3">
                            <h2 id="exo-challenges" className="font-semibold text-color_text">
                                {c.challenges.title}
                            </h2>
                            <span className="text-xs tabular-nums text-color_text_sec">{put(c.challenges.count, { n: challenges.done.length, total: CHALLENGES.length })}</span>
                        </div>
                        <ul className="mt-2 grid gap-2">
                            {CHALLENGES.map((id) => {
                                const done = challenges.done.includes(id);
                                return (
                                    <li key={id} className={`rounded-lg border px-3 py-2 text-sm ${done ? 'border-emerald-500/60 bg-emerald-500/5' : 'border-border_detail'}`}>
                                        <div className="flex items-start gap-2">
                                            <span aria-hidden className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold ${done ? 'bg-emerald-500 text-white' : 'border border-border_detail text-color_text_sec'}`}>
                                                {done ? '✓' : ''}
                                            </span>
                                            <span className={`min-w-0 ${done ? 'text-color_text' : 'text-color_text'}`}>
                                                {challengeText(c, id, counts.first, challenges.temperate.length)}
                                                {done ? <span className="sr-only"> · {c.challenges.done}</span> : null}
                                            </span>
                                        </div>
                                        {id === 'birthYear' && !done ? (
                                            <label className="mt-2 flex flex-wrap items-center gap-2 pl-7 text-xs text-color_text_sec">
                                                <span>{c.challenges.pick}</span>
                                                <select
                                                    value={pickedYear ?? ''}
                                                    onChange={(e) => pickYear(e.target.value ? Number(e.target.value) : null)}
                                                    className="min-h-11 rounded-lg border border-border_detail bg-background px-2 text-base text-color_text sm:min-h-9 sm:text-sm"
                                                >
                                                    <option value="">{c.challenges.pickNone}</option>
                                                    {[...yearsWithPlanets].reverse().map((y) => (
                                                        <option key={y} value={y}>
                                                            {y}
                                                        </option>
                                                    ))}
                                                </select>
                                                <span className="basis-full">{c.challenges.pickNote}</span>
                                            </label>
                                        ) : null}
                                    </li>
                                );
                            })}
                        </ul>
                        <p role="status" className="mt-2 min-h-5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                            {toast ? `${toast}. ${c.challenges.saved}` : ''}
                        </p>
                    </section>

                    <section aria-labelledby="exo-kinds" className="rounded-xl border border-border_detail bg-color_sec p-4">
                        <h2 id="exo-kinds" className="font-semibold text-color_text">
                            {c.kinds.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-color_text_sec">{c.kinds.filter}</p>
                        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                            {EXO_KINDS.map((k) => (
                                <li key={k}>
                                    <button
                                        type="button"
                                        aria-pressed={focus === k}
                                        onClick={() => setFocus(focus === k ? null : k)}
                                        className={`flex min-h-11 w-full items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent ${
                                            focus === k ? 'border-color_text bg-color_hover' : 'border-border_detail hover:bg-color_hover'
                                        }`}
                                    >
                                        <span aria-hidden className="h-3.5 w-3.5 flex-none rounded-full" style={{ background: KIND_COLOR[k] }} />
                                        <span className="min-w-0">
                                            <span className="block font-medium text-color_text">{c.kinds[k]}</span>
                                            <span className="block text-xs text-color_text_sec">{c.kinds.note[k]}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                </aside>
            </div>

            <footer className="mt-4 rounded-xl border border-border_detail bg-color_sec p-4 text-xs text-color_text_sec">
                <p>{put(c.credit, { date: data ? new Date(`${data.fetched}T00:00:00Z`).toLocaleDateString(locale, { timeZone: 'UTC' }) : '…', n: data ? n(data.planets.length) : '…' })}</p>
                <p className="mt-1 italic" lang="en">
                    {c.ack}{' '}
                    <a href="https://exoplanetarchive.ipac.caltech.edu/" target="_blank" rel="noopener noreferrer" className="not-italic text-color_accent underline">
                        exoplanetarchive.ipac.caltech.edu
                    </a>
                </p>
            </footer>
        </div>
    );
}

function challengeText(c: ExoSkyCopy, id: ChallengeId, firstYear: number, temperate: number): string {
    if (id === 'first') return put(c.challenges.first, { year: firstYear });
    if (id === 'temperate3') return put(c.challenges.temperate3, { n: Math.min(temperate, TEMPERATE_TARGET) });
    return c.challenges[id];
}

function Timeline({
    c,
    counts,
    year,
    playing,
    onYear,
    onPlay,
    onAll,
    hint,
}: {
    c: ExoSkyCopy;
    counts: ReturnType<typeof yearCounts>;
    year: number;
    playing: boolean;
    onYear: (y: number) => void;
    onPlay: () => void;
    onAll: () => void;
    hint: string;
}) {
    const max = Math.max(1, ...counts.found);
    return (
        <div className="border-t border-slate-700/60 px-3 pb-3 pt-2 sm:px-5 lg:absolute lg:inset-x-0 lg:bottom-0 lg:border-0 lg:bg-gradient-to-t lg:from-[#02040c] lg:from-60% lg:to-transparent lg:pt-8">
            <div className="flex items-end gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={onPlay}
                    aria-label={playing ? c.pause : c.play}
                    className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-sky-400 text-lg font-bold text-slate-950 hover:bg-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                    <span aria-hidden>{playing ? '❚❚' : '▶'}</span>
                </button>
                <div className="relative min-w-0 flex-1">
                    <input
                        type="range"
                        min={counts.first}
                        max={counts.last}
                        step={1}
                        value={year}
                        onChange={(e) => onYear(Number(e.target.value))}
                        aria-label={c.timeline}
                        aria-valuetext={String(year)}
                        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                    />
                    <div aria-hidden className="flex h-14 items-end gap-px rounded peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-300 sm:h-16">
                        {counts.years.map((y, k) => (
                            <span
                                key={y}
                                title={`${y}: ${counts.found[k]}`}
                                className={`min-w-0 flex-1 rounded-t-sm ${y === year ? 'bg-sky-300' : y < year ? 'bg-sky-500/70' : 'bg-slate-600/50'}`}
                                // Square root: 1996 (6) and 2016 (1 503) both stay visible.
                                style={{ height: `${Math.max(4, Math.sqrt(counts.found[k] / max) * 100)}%` }}
                            />
                        ))}
                    </div>
                    <div aria-hidden className="mt-1 flex justify-between text-[10px] tabular-nums text-slate-400">
                        <span>{counts.first}</span>
                        <span>{Math.round((counts.first + counts.last) / 2)}</span>
                        <span>{counts.last}</span>
                    </div>
                </div>
                <button type="button" onClick={onAll} className="mb-4 hidden min-h-11 flex-none rounded-full border border-slate-500/60 px-3 text-xs font-semibold text-slate-100 hover:bg-slate-800 sm:block">
                    {c.all}
                </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
                {c.timelineNote} <span className="hidden sm:inline">{hint}</span>
            </p>
        </div>
    );
}

function PlanetCard({ c, p, year, locale, onClose }: { c: ExoSkyCopy; p: ExoPlanet; year: number; locale: string; onClose?: () => void }) {
    const none = <span className="italic text-color_text_sec">{c.card.unknown}</span>;
    const rows: [string, React.ReactNode][] = [
        [c.card.host, p.host],
        [c.card.year, p.year],
        [c.card.method, c.methods[p.method] ?? p.method],
        [c.card.distance, p.distLy !== null ? put(c.card.ly, { n: fmt(p.distLy, locale) }) : none],
        [c.card.radius, p.radius !== null ? put(c.card.earth, { n: fmt(p.radius, locale) }) : none],
        [c.card.mass, p.mass !== null ? put(c.card.earth, { n: fmt(p.mass, locale) }) : none],
        [c.card.temp, p.temp !== null ? put(c.card.kelvin, { k: Math.round(p.temp).toLocaleString(locale), c: kelvinToC(p.temp).toLocaleString(locale) }) : none],
        [c.card.system, p.sysPlanets],
    ];
    return (
        <article
            data-testid="exo-card"
            className="relative overflow-hidden rounded-xl border border-slate-600/70 bg-slate-950/90 p-3 pl-4 text-slate-100 shadow-lg backdrop-blur lg:border-border_detail lg:bg-color_sec lg:text-color_text lg:shadow-none"
        >
            <span aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: KIND_COLOR[p.kind] }} />
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em]" style={{ color: KIND_COLOR[p.kind] }}>
                        {c.kinds[p.kind]}
                    </p>
                    <h2 className="break-words text-lg font-bold leading-tight">{p.name}</h2>
                </div>
                {onClose ? (
                    <button type="button" onClick={onClose} aria-label={c.card.close} className="-mr-1 -mt-1 flex h-11 w-11 flex-none items-center justify-center rounded-full text-lg hover:bg-white/10 lg:hover:bg-color_hover">
                        ✕
                    </button>
                ) : null}
            </div>
            {p.kind === 'temperate' ? <p className="mt-1 text-xs">{c.kinds.note.temperate}</p> : null}
            {p.year > year ? <p className="mt-1 text-xs text-amber-300 lg:text-amber-700 dark:lg:text-amber-400">{c.card.hidden}</p> : null}
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs sm:text-sm lg:grid-cols-1 xl:grid-cols-2">
                {rows.map(([k, v]) => (
                    <div key={k} className="min-w-0">
                        <dt className="text-[10px] uppercase tracking-wide opacity-70">{k}</dt>
                        <dd className="break-words font-medium tabular-nums">{v}</dd>
                    </div>
                ))}
            </dl>
        </article>
    );
}
