'use client';

/**
 * B2 · `/me/skills`: six skills, each a small line chart over 12 weeks
 * (0-100, nightly job). No overall score. A skill without enough play reads
 * "Play more to see". The weakest skill gets a plan link (A6) and 3 games.
 * Guests see their own device's profile; no one else can.
 */

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useEffect, useId, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { SKILL_PLAN_TERMS, recentWeeks, type SkillReport, type SkillSeries } from '@/src/lib/player/skillMeta';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { playPath } from '@/src/data/play-path';
import type { OwnGameCard } from '@/src/data/own-game-rules';
import { SKILL_START_GAME } from '@/src/data/own-game-picks';
import type { TranslationKey } from '@/src/constants/translations';

/**
 * S13 · One game per skill to start from, so an empty chart is one tap from
 * its first point: Game9K's own games on the shelves (they report every round;
 * retired ones are not offered). Skills with no such game go to the finder's
 * plan for that skill. `games` holds them, from the server (ownGameCards).
 */
const SKILL_GAME = SKILL_START_GAME;
const startOf = (skill: SkillSeries['skill'], games: readonly OwnGameCard[]) => {
    const game = games.find((g) => g.id === SKILL_GAME[skill]);
    return game ? { href: playPath(game.id), game: game.title } : { href: `/search?term=${encodeURIComponent(SKILL_PLAN_TERMS[skill])}`, game: null };
};

type Load = { state: 'loading' } | { state: 'ok'; report: SkillReport } | { state: 'error' };

const emptyReport = (): SkillReport => {
    const weeks = recentWeeks();
    return {
        weeks,
        skills: (['MEMORY', 'LOGIC', 'REFLEX', 'LANGUAGE', 'MATH', 'CREATIVITY'] as const).map((skill) => ({
            skill,
            points: weeks.map(() => null),
            latest: null,
        })),
        weakest: null,
        suggestions: [],
    };
};

export function MySkillsView({ games }: { games: readonly OwnGameCard[] }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [load, setLoad] = useState<Load>({ state: 'loading' });

    useEffect(() => {
        if (!identity) return;
        if (identity.ephemeral || (identity.kind === 'guest' && !identity.registered)) {
            setLoad({ state: 'ok', report: emptyReport() });
            return;
        }
        let cancelled = false;
        fetch('/api/player/skills', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                if (!res.ok) throw new Error(String(res.status));
                const report = (await res.json()) as SkillReport;
                if (!cancelled) setLoad({ state: 'ok', report });
            })
            .catch(() => {
                if (!cancelled) setLoad({ state: 'error' });
            });
        return () => {
            cancelled = true;
        };
    }, [identity]);

    const report = load.state === 'ok' ? load.report : null;
    const hasAny = report?.skills.some((s) => s.latest != null) ?? false;
    const skillName = (skill: string) => t(`skill.${skill}` as TranslationKey);
    const shortDate = (day: string) =>
        new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' });

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('skills.title')}</h1>
            <p className="mt-2 text-sm text-color_text_sec">{t('skills.intro')}</p>
            {identity && identity.kind !== 'account' ? <p className="mt-1 text-xs text-color_text_sec">{t('skills.thisDevice')}</p> : null}

            {load.state === 'error' ? (
                <p role="alert" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 text-sm text-color_text">
                    {t('skills.offline')}
                </p>
            ) : null}

            {report && !hasAny ? (
                // S13 · One thing to do now: a first round of a skill game (3 rounds give a score overnight).
                <div className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
                    <p className="text-sm text-color_text">{t('skills.empty')}</p>
                    <Link
                        href={startOf('MEMORY', games).href}
                        className="mt-3 inline-flex min-h-11 shrink-0 items-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:mt-0 dark:text-background"
                    >
                        ▶ {t('s13.play', { game: startOf('MEMORY', games).game ?? '' })}
                    </Link>
                </div>
            ) : null}

            {report && report.weakest ? (
                <section aria-labelledby="skills-practice" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                    <h2 id="skills-practice" className="text-lg font-semibold text-color_text">
                        {t('skills.practiceTitle', { skill: skillName(report.weakest) })}
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{t('skills.practiceIntro')}</p>
                    <Link
                        href={`/search?term=${encodeURIComponent(SKILL_PLAN_TERMS[report.weakest])}`}
                        className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        {t('skills.planCta', { skill: skillName(report.weakest) })}
                    </Link>
                    {report.suggestions.length > 0 ? (
                        <ul className="mt-4 grid max-w-lg grid-cols-3 gap-3">
                            {report.suggestions.map((g) => (
                                <li key={g.slug}>
                                    <Link href={`${playPath(g.slug)}`} className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                                        <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-border_detail">
                                            <GameCover title={gameTitle(g, t)} src={cardImageUrl(g.image, 320)} loading="lazy" decoding="async" width={320} height={240} className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105" />
                                        </span>
                                        <span className="mt-1 line-clamp-2 block text-xs font-medium text-color_text">{gameTitle(g, t)}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </section>
            ) : null}

            <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {(report ?? emptyReport()).skills.map((s) => (
                    <li key={s.skill}>
                        <SkillCard games={games} series={s} weeks={(report ?? emptyReport()).weeks} name={skillName(s.skill)} shortDate={shortDate} loading={load.state === 'loading'} />
                    </li>
                ))}
            </ul>

            {report && hasAny ? (
                <details className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                    <summary className="cursor-pointer text-sm font-semibold text-color_text">{t('skills.table')}</summary>
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-left text-xs text-color_text">
                            <thead>
                                <tr>
                                    <th scope="col" className="py-1 pr-3 font-semibold">{t('skills.weekCol')}</th>
                                    {report.skills.map((s) => (
                                        <th key={s.skill} scope="col" className="py-1 pr-3 font-semibold">{skillName(s.skill)}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {report.weeks.map((w, i) => (
                                    <tr key={w} className="border-t border-border_detail">
                                        <th scope="row" className="py-1 pr-3 font-normal text-color_text_sec">{shortDate(w)}</th>
                                        {report.skills.map((s) => (
                                            <td key={s.skill} className="py-1 pr-3 tabular-nums">{s.points[i] ?? '–'}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </details>
            ) : null}
        </div>
    );
}

// ─── One skill: hero number + 12-week line ──────────────────────────────────

const W = 300;
const H = 120;
const PAD = { top: 8, right: 8, bottom: 20, left: 26 };

function SkillCard({
    games,
    series,
    weeks,
    name,
    shortDate,
    loading,
}: {
    games: readonly OwnGameCard[];
    series: SkillSeries;
    weeks: string[];
    name: string;
    shortDate: (d: string) => string;
    loading: boolean;
}) {
    const { t } = useLanguage();
    const [hover, setHover] = useState<number | null>(null);
    const titleId = useId();
    const n = weeks.length;
    const x = (i: number) => PAD.left + (i * (W - PAD.left - PAD.right)) / Math.max(n - 1, 1);
    const y = (v: number) => PAD.top + ((100 - v) * (H - PAD.top - PAD.bottom)) / 100;

    // Segments between consecutive known weeks; a missing week breaks the line.
    const segments: string[] = [];
    let current = '';
    series.points.forEach((p, i) => {
        if (p == null) {
            if (current) segments.push(current);
            current = '';
            return;
        }
        current += `${current ? 'L' : 'M'}${x(i).toFixed(1)},${y(p).toFixed(1)}`;
    });
    if (current) segments.push(current);
    const lastIndex = series.points.reduce<number>((acc, p, i) => (p != null ? i : acc), -1);

    const pick = (clientX: number, rect: DOMRect) => {
        const sx = ((clientX - rect.left) / rect.width) * W;
        const i = Math.round(((sx - PAD.left) / (W - PAD.left - PAD.right)) * (n - 1));
        setHover(Math.min(Math.max(i, 0), n - 1));
    };

    const hv = hover != null ? series.points[hover] : null;

    return (
        <figure className="viz-skill rounded-lg border border-border_detail bg-color_sec p-4" aria-labelledby={titleId}>
            <style>{`
                .viz-skill { --series-1: #257de0; }
                :root.dark .viz-skill, .dark .viz-skill { --series-1: #338ced; }
            `}</style>
            <figcaption id={titleId} className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-semibold text-color_text">{name}</span>
                {series.latest != null ? (
                    <span className="text-right">
                        <span className="text-2xl font-bold tabular-nums text-color_text">{series.latest}</span>
                        <span className="ml-1 text-xs text-color_text_sec">/ 100</span>
                    </span>
                ) : (
                    <span className="text-xs text-color_text_sec">{loading ? '…' : t('skills.playMore')}</span>
                )}
            </figcaption>
            <div className="relative mt-2">
                <svg
                    viewBox={`0 0 ${W} ${H}`}
                    className="block h-auto w-full touch-none"
                    role="img"
                    aria-label={t('skills.chartLabel', { skill: name })}
                    onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
                    onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
                    onPointerLeave={() => setHover(null)}
                >
                    {[0, 50, 100].map((v) => (
                        <g key={v}>
                            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="stroke-border_detail" strokeWidth={1} />
                            <text x={PAD.left - 6} y={y(v) + 3} textAnchor="end" className="fill-color_text_sec" fontSize={9}>
                                {v}
                            </text>
                        </g>
                    ))}
                    <text x={x(0)} y={H - 4} textAnchor="start" className="fill-color_text_sec" fontSize={9}>
                        {shortDate(weeks[0])}
                    </text>
                    <text x={x(n - 1)} y={H - 4} textAnchor="end" className="fill-color_text_sec" fontSize={9}>
                        {shortDate(weeks[n - 1])}
                    </text>
                    {hover != null ? (
                        <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-color_text_sec" strokeWidth={1} strokeDasharray="2 2" />
                    ) : null}
                    {segments.map((d, i) => (
                        <path key={i} d={d} fill="none" stroke="var(--series-1)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                    ))}
                    {series.points.map((p, i) =>
                        p != null && (i === lastIndex || i === hover || isolated(series.points, i)) ? (
                            <circle key={i} cx={x(i)} cy={y(p)} r={4} fill="var(--series-1)" className="stroke-color_sec" strokeWidth={2} />
                        ) : null
                    )}
                </svg>
                {hover != null ? (
                    <div
                        role="status"
                        className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border_detail bg-background px-2 py-1 text-xs shadow"
                        style={{ left: `${(x(hover) / W) * 100}%` }}
                    >
                        <span className="font-bold tabular-nums text-color_text">{hv ?? t('skills.noScore')}</span>
                        <span className="ml-1 text-color_text_sec">{t('skills.week', { date: shortDate(weeks[hover]) })}</span>
                    </div>
                ) : null}
            </div>
            {series.latest == null && !loading ? <SkillStart skill={series.skill} name={name} games={games} /> : null}
        </figure>
    );
}

/** S13 · Under a chart with no score yet: the game that gives it its first point. */
function SkillStart({ skill, name, games }: { skill: SkillSeries['skill']; name: string; games: readonly OwnGameCard[] }) {
    const { t } = useLanguage();
    const start = startOf(skill, games);
    return (
        <Link
            href={start.href}
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-color_accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
            {start.game ? `▶ ${t('s13.play', { game: start.game })}` : `${t('s13.skills.find', { skill: name })} →`}
        </Link>
    );
}

/** A known week with no known neighbour would draw nothing: give it a dot. */
function isolated(points: (number | null)[], i: number): boolean {
    return (i === 0 || points[i - 1] == null) && (i === points.length - 1 || points[i + 1] == null);
}
