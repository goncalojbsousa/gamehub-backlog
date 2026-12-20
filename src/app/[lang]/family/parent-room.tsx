'use client';

/**
 * "Phòng phụ huynh": the first thing a parent sees on a family group's page, above the planet.
 * One card per child (today's minutes against the day limit, whether the child lets the parents
 * follow, the limit as five buttons), the two steps when a child has not turned it on or the group
 * has no child yet, and what is always on for everyone (file 02 of docs/quy-tac: no switch, only true claims).
 * Only parents of the group see it (`view.guardian`); the child's own switch stays in the family panel.
 */

import Link from '@/src/components/locale-link';
import type { ReactNode } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { FamilyMember } from '@/src/lib/friends/family';
import { card } from '../friends/friends-shared';
import { put, useFamilyCopy, type FamilyCopy } from './copy';
import type { Family } from './use-family';

/** Same list as DAILY_MINUTES in lib/friends/rules.ts, which needs node:crypto. */
export const LIMITS = [30, 60, 90, 120, 180] as const;
/** The legal day limit for under-18s (DAY_LIMIT_MS in lib/player/age.ts). */
const LEGAL_DAY = 180;
const minutes = (ms: number) => Math.round(ms / 60_000);

export function ParentRoom({ family, onInvite }: { family: Family; onInvite: () => void }) {
    const c = useFamilyCopy();
    const { view } = family;
    if (!view?.guardian) return null;
    const children = view.members.filter((m) => m.child && !m.me);

    return (
        <section aria-labelledby="fam-room" className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h2 id="fam-room" className="font-display text-xl font-semibold text-color_text sm:text-2xl">
                    {c.room.title}
                </h2>
                <p className="text-xs text-color_text_sec">{c.room.onlyParents}</p>
            </div>
            <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="grid min-w-0 gap-4 2xl:grid-cols-2">
                    {children.length ? (
                        children.map((m) => <ChildCard key={m.playerId} m={m} family={family} c={c} />)
                    ) : (
                        <Steps title={c.room.noChildTitle} steps={[c.room.noChild1, c.room.noChild2]} note={c.room.noChildNote}>
                            <button
                                type="button"
                                onClick={onInvite}
                                className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover"
                            >
                                {c.room.getCode}
                            </button>
                        </Steps>
                    )}
                </div>
                <AlwaysOn c={c} />
            </div>
            {family.error ? (
                <p role="alert" className="mt-3 text-sm text-red-600">
                    {family.error}
                </p>
            ) : null}
        </section>
    );
}

function ChildCard({ m, family, c }: { m: FamilyMember; family: Family; c: FamilyCopy }) {
    const { locale } = useLanguage();
    const on = Boolean(m.time);
    const weekday = (day: string) =>
        new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, {
            weekday: 'short',
        });

    return (
        <article aria-labelledby={`fam-${m.playerId}`} className={`${card} min-w-0`}>
            <header className="flex items-center gap-3">
                <span aria-hidden className="flex h-10 w-10 flex-none items-center justify-center rounded-full border border-color_accent/30 bg-color_accent/10 font-semibold text-color_accent">
                    {m.nickname.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                    <h3 id={`fam-${m.playerId}`} className="truncate text-lg font-semibold text-color_text">
                        {m.nickname}
                    </h3>
                    {m.email ? <span className="block truncate text-xs text-color_text_sec">{m.email}</span> : null}
                </span>
                <span
                    className={`flex-none rounded-full px-2.5 py-1 text-xs font-semibold ${
                        on ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200' : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100'
                    }`}
                >
                    {on ? `● ${c.room.following}` : c.room.notFollowing}
                </span>
            </header>

            {m.time ? (
                <>
                    <Today ms={m.time.todayMs} limit={m.dailyMinutes} c={c} />
                    <LimitPicker m={m} family={family} c={c} />
                    {m.time.games.length ? (
                        <ul className="mt-4 space-y-1 text-sm">
                            {m.time.games.map((g) => (
                                <li key={g.gameSlug} className="flex justify-between gap-3">
                                    <Link href={`/play/${g.gameSlug}`} className="min-w-0 truncate text-color_accent hover:underline">
                                        {g.title}
                                    </Link>
                                    <span className="shrink-0 tabular-nums text-color_text_sec">{put(c.minutes, Math.max(1, minutes(g.ms)))}</span>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                    <h4 className="mt-4 text-sm font-medium text-color_text_sec">{c.weekTitle}</h4>
                    <ol className="mt-2 flex h-24 items-end gap-2">
                        {m.time.week.map((d) => (
                            <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs tabular-nums text-color_text_sec">
                                {minutes(d.ms)}
                                <span
                                    aria-hidden
                                    className="w-full rounded-t bg-color_accent"
                                    style={{
                                        height: `${Math.max(3, Math.min(1, d.ms / (LEGAL_DAY * 60_000)) * 65)}%`,
                                        opacity: d.ms ? 1 : 0.25,
                                    }}
                                />
                                {weekday(d.day)}
                            </li>
                        ))}
                    </ol>
                </>
            ) : (
                <Steps title={c.room.stepsTitle} steps={[c.room.step1, c.room.step2]} note={c.room.whyChild} bare />
            )}
        </article>
    );
}

/** "Hôm nay 35 / 60 phút" with a bar; no parent limit means the legal 180. */
function Today({ ms, limit, c }: { ms: number; limit: number | null; c: FamilyCopy }) {
    const max = limit ?? LEGAL_DAY;
    const used = minutes(ms);
    const pct = Math.min(100, Math.round((used / max) * 100));
    const done = used >= max;
    return (
        <div className="mt-4">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-2xl font-bold tabular-nums text-color_text">{c.room.today.replace('{n}', String(used)).replace('{m}', String(max))}</span>
                <span className={`text-sm ${done ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-color_text_sec'}`}>{done ? c.room.reached : put(c.room.left, max - used)}</span>
            </p>
            <div role="progressbar" aria-label={c.room.todayLabel} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(used, max)} className="mt-2 h-2.5 overflow-hidden rounded-full bg-color_hover">
                <div className={`h-full rounded-full ${done ? 'bg-amber-500' : 'bg-color_accent'}`} style={{ width: `${Math.max(2, pct)}%` }} />
            </div>
            {limit === null ? <p className="mt-1 text-xs text-color_text_sec">{c.room.legalNote}</p> : null}
        </div>
    );
}

/** Five buttons instead of a drop-down: easier for a thumb, nothing outside the law to pick. */
function LimitPicker({ m, family, c }: { m: FamilyMember; family: Family; c: FamilyCopy }) {
    const value = m.dailyMinutes ?? LEGAL_DAY;
    const labelId = `fam-lim-${m.playerId}`;
    return (
        <div className="mt-4">
            <p id={labelId} className="text-sm font-medium text-color_text">
                {c.room.limitLabel}
            </p>
            <div role="group" aria-labelledby={labelId} className="mt-2 grid grid-cols-5 gap-1.5">
                {LIMITS.map((n) => {
                    const chosen = n === value;
                    return (
                        <button
                            key={n}
                            type="button"
                            aria-pressed={chosen}
                            aria-label={put(c.minutes, n)}
                            disabled={family.busy}
                            onClick={() => (chosen ? undefined : void family.patch({ playerId: m.playerId, dailyMinutes: n }))}
                            className={`min-h-11 rounded-lg border text-base font-semibold tabular-nums transition-colors disabled:cursor-wait ${
                                chosen ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail bg-color_main text-color_text hover:bg-color_hover'
                            }`}
                        >
                            {n}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function Steps({ title, steps, note, bare, children }: { title: string; steps: string[]; note: string; bare?: boolean; children?: ReactNode }) {
    return (
        <div className={bare ? 'mt-4' : `${card} min-w-0`}>
            <p className="font-semibold text-color_text">{title}</p>
            <ol className="mt-3 space-y-3">
                {steps.map((s, i) => (
                    <li key={i} className="flex gap-3 text-sm text-color_text">
                        <span aria-hidden className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-color_accent text-sm font-bold text-white dark:text-background">
                            {i + 1}
                        </span>
                        <span className="pt-1">{s}</span>
                    </li>
                ))}
            </ol>
            <p className="mt-3 text-xs text-color_text_sec">{note}</p>
            {children}
        </div>
    );
}

/** File 02 of docs/quy-tac is never relaxed, so these are shown locked, not as switches. */
function AlwaysOn({ c }: { c: FamilyCopy }) {
    return (
        <aside aria-labelledby="fam-always" className="min-w-0 rounded-lg border border-emerald-600/30 bg-emerald-50 p-4 dark:border-emerald-400/30 dark:bg-emerald-950/30">
            <div className="flex items-center gap-3">
                <span aria-hidden className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
                        <path d="M8.5 12l2.5 2.5 4.5-5" />
                    </svg>
                </span>
                <span className="min-w-0">
                    <h3 id="fam-always" className="font-semibold text-color_text">
                        {c.room.alwaysTitle}
                    </h3>
                    <span className="block text-xs text-color_text_sec">{c.room.alwaysText}</span>
                </span>
            </div>
            <ul className="mt-3 space-y-2">
                {c.room.always.map((s) => (
                    <li key={s} className="flex gap-2 text-sm text-color_text">
                        <span aria-hidden className="flex-none">
                            🔒
                        </span>
                        <span>{s}</span>
                    </li>
                ))}
            </ul>
            <Link href="/parents" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">
                {c.room.more} →
            </Link>
        </aside>
    );
}
