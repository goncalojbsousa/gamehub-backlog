'use client';

/**
 * The family part of a group page: who is a parent, a child's play time and
 * daily limit (only once the child lets the parents in), and games sent.
 */

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { FamilyMember, Gift } from '@/src/lib/friends/family';
import { api, card, primary, secondary } from '../friends/friends-shared';
import { put, useFamilyCopy } from './copy';

interface View {
    owner: boolean;
    guardian: boolean;
    members: FamilyMember[];
    gifts: Gift[];
}
/** Same list as DAILY_MINUTES in lib/friends/rules.ts, which needs node:crypto. */
const LIMITS = [30, 60, 90, 120, 180];
const minutes = (ms: number) => Math.round(ms / 60_000);

export function FamilyPanel({ id }: { id: string }) {
    const c = useFamilyCopy();
    const { locale } = useLanguage();
    const [view, setView] = useState<View | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const r = await api<View>(`/api/friends/${id}/family`);
        if (r.ok) setView(r.data);
    }, [id]);
    useEffect(() => void load(), [load]);

    const send = async (url: string, init: RequestInit) => {
        setBusy(true);
        const r = await api(url, init);
        setError(r.ok ? null : (c.errors[String(r.data.code)] ?? c.failed));
        await load();
        setBusy(false);
    };
    const patch = (body: object) => send(`/api/friends/${id}/family`, { method: 'PATCH', body: JSON.stringify(body) });

    if (!view) return null;
    const me = view.members.find((m) => m.me);
    const parents = view.members.filter((m) => m.guardian);
    const children = view.guardian ? view.members.filter((m) => m.child && !m.me) : [];
    const weekday = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { weekday: 'short' });

    return (
        <>
            {me?.child ? (
                <section aria-labelledby="fam-guide" className={`${card} mt-4`}>
                    <label className="flex items-start gap-3">
                        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={me.guided} disabled={busy} onChange={(e) => void patch({ guided: e.target.checked })} />
                        <span>
                            <span id="fam-guide" className="block font-semibold text-color_text">{c.guideTitle}</span>
                            <span className="mt-1 block text-sm text-color_text_sec">{c.guideText}</span>
                            <span className="mt-1 block text-sm text-color_text">{parents.length ? put(c.guideParents, parents.map((p) => p.nickname).join(', ')) : c.noParent}</span>
                            {me.guided && me.dailyMinutes ? <span className="mt-1 block text-sm text-color_text">{c.limit}: {put(c.minutes, me.dailyMinutes)}</span> : null}
                        </span>
                    </label>
                </section>
            ) : null}

            {children.map((m) => (
                <section key={m.playerId} aria-label={m.nickname} className={`${card} mt-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="min-w-0 truncate text-lg font-semibold text-color_text">
                            {m.nickname}
                            {m.email ? <span className="ml-2 break-all text-sm font-normal text-color_text_sec">{m.email}</span> : null}
                        </h2>
                        {m.time ? (
                            <label className="flex items-center gap-2 text-sm text-color_text">
                                {c.limit}
                                <select
                                    className="rounded-lg border border-border_detail bg-color_main px-2 py-2"
                                    value={m.dailyMinutes ?? 180}
                                    disabled={busy}
                                    onChange={(e) => void patch({ playerId: m.playerId, dailyMinutes: Number(e.target.value) })}
                                >
                                    {LIMITS.map((n) => (
                                        <option key={n} value={n}>{put(c.minutes, n)}</option>
                                    ))}
                                </select>
                            </label>
                        ) : null}
                    </div>
                    {m.time ? (
                        <>
                            <p className="mt-2 text-2xl font-bold text-color_text">{put(c.today, minutes(m.time.todayMs))}</p>
                            {m.time.games.length ? (
                                <ul className="mt-2 space-y-1 text-sm">
                                    {m.time.games.map((g) => (
                                        <li key={g.gameSlug} className="flex justify-between gap-3">
                                            <Link href={`/play/${g.gameSlug}`} className="min-w-0 truncate text-color_accent hover:underline">{g.title}</Link>
                                            <span className="shrink-0 text-color_text_sec">{put(c.minutes, Math.max(1, minutes(g.ms)))}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-1 text-sm text-color_text_sec">{c.noPlay}</p>
                            )}
                            <h3 className="mt-4 text-sm font-medium text-color_text_sec">{c.weekTitle}</h3>
                            <ol className="mt-2 flex h-24 items-end gap-2">
                                {m.time.week.map((d) => (
                                    <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs text-color_text_sec">
                                        {minutes(d.ms)}
                                        <span aria-hidden className="w-full rounded-t bg-color_accent" style={{ height: `${Math.max(3, Math.min(1, d.ms / (180 * 60_000)) * 65)}%`, opacity: d.ms ? 1 : 0.25 }} />
                                        {weekday(d.day)}
                                    </li>
                                ))}
                            </ol>
                        </>
                    ) : (
                        <p className="mt-2 text-sm text-color_text_sec">{c.notGuided}</p>
                    )}
                </section>
            ))}

            <section aria-labelledby="fam-gifts" className={`${card} mt-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 id="fam-gifts" className="font-semibold text-color_text">{c.giftsTitle}</h2>
                    <Link href="/games" className={secondary}>{c.pickGame}</Link>
                </div>
                {view.gifts.length === 0 ? <p className="mt-2 text-sm text-color_text_sec">{c.giftsEmpty}</p> : null}
                <ul className="mt-2 divide-y divide-border_detail">
                    {view.gifts.filter((g) => g.game).map((g) => (
                        <li key={g.id} className="flex items-center gap-3 py-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={g.game!.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                            <span className="min-w-0 flex-1">
                                <Link href={`/play/${g.game!.id}`} className="block truncate font-medium text-color_text hover:underline">{g.game!.title}</Link>
                                <span className="block truncate text-xs text-color_text_sec">{put(g.sent ? c.giftTo : c.giftFrom, g.sent ? g.to : g.from)} · {c.notes[g.note]}</span>
                            </span>
                            <span className="shrink-0 text-xs text-color_text_sec">{g.played ? `✓ ${c.played}` : g.closed ? c.away : c.waiting}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="fam-people" className={`${card} mt-4`}>
                <h2 id="fam-people" className="font-semibold text-color_text">{c.peopleTitle}</h2>
                {parents.length === 0 ? <p className="mt-1 text-sm text-color_text">{c.noParent}</p> : null}
                <ul className="mt-2 divide-y divide-border_detail">
                    {view.members.map((m) => (
                        <li key={m.playerId} className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm">
                            <span className="min-w-0 text-color_text">
                                <span className="block truncate">
                                    {m.nickname}
                                    <span className="ml-2 text-xs text-color_text_sec">{[m.me ? c.you : '', m.guardian ? c.parent : '', m.child ? c.child : ''].filter(Boolean).join(' · ')}</span>
                                </span>
                                {m.email ? <span className="block truncate text-xs text-color_text_sec">{m.email}</span> : null}
                            </span>
                            {m.canBeGuardian || (view.owner && m.guardian) ? (
                                <button type="button" className={m.guardian ? secondary : primary} disabled={busy} onClick={() => void patch({ playerId: m.playerId, guardian: !m.guardian })}>
                                    {m.guardian ? c.unmakeParent : c.makeParent}
                                </button>
                            ) : null}
                        </li>
                    ))}
                </ul>
                <p className="mt-2 text-xs text-color_text_sec">{c.parentRule}</p>
            </section>
            {error ? <p role="alert" className="mt-3 text-sm text-red-600">{error}</p> : null}
        </>
    );
}
