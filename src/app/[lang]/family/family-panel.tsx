'use client';

/**
 * The family part beside the planet: a child's own "let my parents follow along" switch, games sent
 * and who is a parent. A child's play time and day limit are in the parents' room at the top (parent-room.tsx).
 */

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { card, primary, secondary } from '../friends/friends-shared';
import { put, useFamilyCopy } from './copy';
import type { Family } from './use-family';
import { playPath } from '@/src/data/own-game-paths';

export function FamilyPanel({ family }: { family: Family }) {
    const c = useFamilyCopy();
    const { view, busy, error, patch } = family;

    if (!view) return null;
    const me = view.members.find((m) => m.me);
    const parents = view.members.filter((m) => m.guardian);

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

            <section aria-labelledby="fam-gifts" className={`${card} mt-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 id="fam-gifts" className="font-semibold text-color_text">{c.giftsTitle}</h2>
                    <Link href="/games" className={secondary}>{c.pickGame}</Link>
                </div>
                {view.gifts.length === 0 ? <p className="mt-2 text-sm text-color_text_sec">{c.giftsEmpty}</p> : null}
                <ul className="mt-2 divide-y divide-border_detail">
                    {view.gifts.filter((g) => g.game).map((g) => (
                        <li key={g.id} className="flex items-center gap-3 py-3">
                            <GameCover title={g.game!.title} src={g.game!.image} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                            <span className="min-w-0 flex-1">
                                <Link href={`${playPath(g.game!.id)}`} className="block truncate font-medium text-color_text hover:underline">{g.game!.title}</Link>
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
            {/* A parent sees errors in the parents' room at the top instead. */}
            {error && !view.guardian ? <p role="alert" className="mt-3 text-sm text-red-600">{error}</p> : null}
        </>
    );
}
