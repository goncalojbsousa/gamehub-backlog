'use client';

/**
 * "Điện thoại của Chip" (docs/nghiep-vu/31-dien-thoai-cua-chip.md): Chip's
 * messages of the day arrive one by one, the player answers with one of two
 * buttons, Chip replies, sends today's game, and leaves a small puzzle for
 * tomorrow. Earlier days stay above, like a phone's conversation.
 *
 * Everything is kept on the device (src/lib/chip/state.ts). The only thing
 * sent to the server is the answer's letter, for "x% chose like you".
 */

import Link from '@/src/components/locale-link';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { vnDay } from '@/src/lib/player/ids';
import { readRecentlyPlayed } from '@/src/lib/recentlyPlayed';
import { playPath } from '@/src/data/play-path';
import { gameTitle } from '@/src/data/playcombo';
import { useReducedMotion } from '@/src/components/season/use-season';
import { Mascot } from '@/src/components/chat/mascot';
import { CHIP_DAYS, CHIP_DAY_COUNT, sameShare, type ChipChoice } from '@/src/lib/chip/days';
import {
    answer,
    chipToday,
    emptyChipState,
    markPlayed,
    readChipState,
    writeChipState,
    type ChipState,
    type ChipToday,
} from '@/src/lib/chip/state';
import { fill, useChipCopy, type ChipCopy } from './copy';

type Item =
    | { k: 'divider'; n: number }
    | { k: 'bot'; text: string }
    | { k: 'me'; text: string }
    | { k: 'choices'; n: number }
    | { k: 'link'; n: number; choice: ChipChoice }
    | { k: 'mission'; n: number }
    | { k: 'same'; n: number; choice: ChipChoice };

const gameOf = (n: number) => CHIP_DAYS[n - 1]?.game;

/** Cover of each day's game, by id: read on the server, so the list of our games stays out of this page's JavaScript. */
export type MissionCovers = Readonly<Record<string, string>>;

/** The messages of day `n`, as far as the state goes (all of them once it is answered). */
function dayItems(n: number, c: ChipCopy, state: ChipState, gameName: (id: string) => string): Item[] {
    const day = c.days[n - 1];
    const saved = state.days[n];
    const items: Item[] = [{ k: 'divider', n }];
    const prev = state.days[n - 1];
    const prevGame = gameOf(n - 1);
    if (prev?.played && prevGame) items.push({ k: 'bot', text: fill(c.missionDone, { game: gameName(prevGame) }) });
    for (const text of day.intro) items.push({ k: 'bot', text });
    if (!saved) {
        items.push({ k: 'choices', n });
        return items;
    }
    const pick = saved.choice === 'a' ? 0 : 1;
    const chosen = day.choices[pick];
    items.push({ k: 'me', text: chosen.label });
    for (const text of chosen.reply) items.push({ k: 'bot', text });
    if (CHIP_DAYS[n - 1]?.links && chosen.link) items.push({ k: 'link', n, choice: saved.choice });
    for (const text of day.mission) items.push({ k: 'bot', text });
    items.push({ k: 'mission', n });
    for (const text of day.outro) items.push({ k: 'bot', text });
    items.push({ k: 'same', n, choice: saved.choice });
    return items;
}

/** How long Chip "types" before a message: longer for longer messages, never long. */
const typingTime = (item: Item | undefined) => (item?.k === 'bot' ? Math.min(1800, 450 + item.text.length * 16) : 300);

export function ChipPhone({ covers }: { covers: MissionCovers }) {
    const c = useChipCopy();
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const reduced = useReducedMotion();
    const [state, setState] = useState<ChipState | null>(null);
    const [today, setToday] = useState('');
    /** The day being read on this visit, and how many of its items are out. */
    const [live, setLive] = useState<number | null>(null);
    const [shown, setShown] = useState(0);
    const endRef = useRef<HTMLDivElement>(null);

    const gameName = useCallback((id: string) => {
        return gameTitle({ id, title: id }, t);
    }, [t]);

    useEffect(() => {
        const day = vnDay();
        const saved = markPlayed(readChipState(), gameOf, readRecentlyPlayed());
        writeChipState(saved);
        const now = chipToday(saved, day);
        setToday(day);
        setState(saved);
        setLive(now.kind === 'open' ? now.n : null);
    }, []);

    const status: ChipToday | null = state && today ? chipToday(state, today) : null;
    const liveItems = useMemo(() => (state && live ? dayItems(live, c, state, gameName) : []), [state, live, c, gameName]);

    // Let the live day's items out one by one; stop at the answer buttons.
    useEffect(() => {
        if (shown >= liveItems.length) return;
        if (liveItems[shown]?.k === 'choices') return;
        if (reduced) {
            const stop = liveItems.findIndex((it, i) => i >= shown && it.k === 'choices');
            setShown(stop < 0 ? liveItems.length : stop);
            return;
        }
        const id = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? 0 : typingTime(liveItems[shown]));
        return () => window.clearTimeout(id);
    }, [shown, liveItems, reduced]);

    useEffect(() => {
        if (live && shown > 1) endRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    }, [shown, live, reduced]);

    const choose = (n: number, choice: ChipChoice) => {
        if (!state) return;
        const recent = readRecentlyPlayed();
        const next = answer(state, n, choice, today, recent.indexOf(gameOf(n) ?? ''));
        if (next === state) return;
        writeChipState(next);
        setState(next);
        const identity = player?.identity;
        if (identity && !identity.ephemeral) {
            void fetch('/api/chip/choices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeaders(identity) },
                credentials: 'same-origin',
                body: JSON.stringify({ day: n, choice }),
            }).catch(() => undefined);
        }
    };

    const restart = () => {
        if (!window.confirm(c.restartConfirm)) return;
        const fresh = emptyChipState();
        writeChipState(fresh);
        setState(fresh);
        setLive(1);
        setShown(0);
    };

    // Days fully read before this visit's live day.
    const pastDays = state ? Object.keys(state.days).map(Number).filter((n) => n !== live).sort((a, b) => a - b) : [];
    const pending = live !== null && shown < liveItems.length && liveItems[shown]?.k !== 'choices';
    const dayNow = status?.kind === 'done' ? CHIP_DAY_COUNT : (status?.n ?? 1);

    return (
        <div className="container mx-auto max-w-5xl px-3 pb-10 sm:px-4 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <section aria-labelledby="chip-title" className="overflow-hidden rounded-2xl border border-border_detail bg-color_main shadow-sm">
                    <header className="flex items-center gap-3 border-b border-border_detail bg-color_sec px-4 py-3">
                        <Mascot size={44} talking={pending} />
                        <div className="min-w-0 flex-1">
                            <h1 id="chip-title" className="truncate font-bold text-color_text">
                                {c.title}
                            </h1>
                            <p className="truncate text-xs text-color_text_sec">
                                {c.status} · {c.stage} · {fill(c.dayOf, { n: dayNow, total: CHIP_DAY_COUNT })}
                            </p>
                        </div>
                        {/* Nuôi Chip (doc 45): the way in for players whose home card is not shown yet. */}
                        <Link
                            href="/chip/home"
                            aria-label={t('chip.card.home')}
                            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border_detail bg-color_main px-2 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent sm:px-3"
                        >
                            <span aria-hidden>🏠</span>
                            <span aria-hidden className="hidden sm:inline">
                                {t('chip.card.home')}
                            </span>
                        </Link>
                    </header>

                    <div className="min-h-[60vh] space-y-3 px-3 py-4 sm:px-5" aria-live="polite" data-testid="chip-thread">
                        {state === null ? <TypingRow label={c.typing} /> : null}
                        {state
                            ? pastDays.map((n) => (
                                  <ItemsView key={n} items={dayItems(n, c, state, gameName)} c={c} state={state} covers={covers} gameName={gameName} onChoose={choose} />
                              ))
                            : null}
                        {state && live ? <ItemsView items={liveItems.slice(0, shown + (liveItems[shown]?.k === 'choices' ? 1 : 0))} c={c} state={state} covers={covers} gameName={gameName} onChoose={choose} /> : null}
                        {pending && shown > 0 && !reduced ? <TypingRow label={c.typing} /> : null}

                        {state && status && !pending && (live === null || shown >= liveItems.length) ? <EndNote c={c} status={status} /> : null}
                        <div ref={endRef} />
                    </div>
                </section>

                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-2xl border border-border_detail bg-color_sec p-4">
                        <h2 className="text-sm font-semibold text-color_text">{c.sideTitle}</h2>
                        <ol className="mt-3 space-y-1.5">
                            {CHIP_DAYS.map((d) => {
                                const done = Boolean(state?.days[d.n]);
                                const isToday = status?.kind === 'open' && status.n === d.n;
                                return (
                                    <li key={d.n} className="flex items-center gap-2 text-sm">
                                        <span
                                            aria-hidden="true"
                                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                                done ? 'bg-color_accent text-white dark:text-background' : isToday ? 'border-2 border-color_accent text-color_accent' : 'bg-zinc-200 text-color_text_sec dark:bg-zinc-700'
                                            }`}
                                        >
                                            {done ? '✓' : d.n}
                                        </span>
                                        <span className={done ? 'text-color_text' : 'text-color_text_sec'}>
                                            {done ? c.days[d.n - 1].title : isToday ? c.sideToday : c.sideLocked}
                                        </span>
                                    </li>
                                );
                            })}
                        </ol>
                        <p className="mt-3 text-xs text-color_text_sec">{c.sideNote}</p>
                    </div>
                    {state && Object.keys(state.days).length > 0 ? (
                        <button type="button" onClick={restart} className="text-xs text-color_text_sec underline-offset-2 hover:underline">
                            {c.restart}
                        </button>
                    ) : null}
                </aside>
            </div>
        </div>
    );
}

function ItemsView({
    items,
    covers,
    c,
    state,
    gameName,
    onChoose,
}: {
    items: Item[];
    covers: MissionCovers;
    c: ChipCopy;
    state: ChipState;
    gameName: (id: string) => string;
    onChoose: (n: number, choice: ChipChoice) => void;
}) {
    return (
        <>
            {items.map((it, i) => {
                switch (it.k) {
                    case 'divider':
                        return (
                            <p key={i} className="py-2 text-center text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                {fill(c.dayOf, { n: it.n, total: CHIP_DAY_COUNT })}
                            </p>
                        );
                    case 'bot':
                        return <BotBubble key={i}>{it.text}</BotBubble>;
                    case 'me':
                        return (
                            <div key={i} className="flex justify-end">
                                <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-color_reverse_sec px-3.5 py-2 text-sm text-color_main">
                                    <span className="sr-only">{c.you}: </span>
                                    {it.text}
                                </p>
                            </div>
                        );
                    case 'choices':
                        return (
                            <div key={i} className="flex flex-col items-end gap-2 pt-1 sm:flex-row sm:justify-end" data-testid="chip-choices">
                                {c.days[it.n - 1].choices.map((ch, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => onChoose(it.n, idx === 0 ? 'a' : 'b')}
                                        className="min-h-11 rounded-full border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                    >
                                        {ch.label}
                                    </button>
                                ))}
                            </div>
                        );
                    case 'link': {
                        const href = CHIP_DAYS[it.n - 1]?.links?.[it.choice === 'a' ? 0 : 1];
                        const label = c.days[it.n - 1].choices[it.choice === 'a' ? 0 : 1].link;
                        return href && label ? (
                            <div key={i} className="pl-9">
                                <Link
                                    href={href}
                                    className="inline-flex min-h-11 items-center rounded-full border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                >
                                    {label} →
                                </Link>
                            </div>
                        ) : null;
                    }
                    case 'mission':
                        return <MissionCard key={i} n={it.n} covers={covers} c={c} played={Boolean(state.days[it.n]?.played)} gameName={gameName} />;
                    case 'same':
                        return <SameLine key={i} n={it.n} choice={it.choice} c={c} />;
                }
            })}
        </>
    );
}

function BotBubble({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-start gap-2">
            <Mascot size={28} className="mt-0.5 shrink-0" />
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm border border-border_detail bg-color_sec px-3.5 py-2.5 text-sm text-color_text sm:text-[15px]">{children}</p>
        </div>
    );
}

function TypingRow({ label }: { label: string }) {
    return (
        <div className="flex items-center gap-2" role="status">
            <Mascot size={28} className="shrink-0" />
            <span className="sr-only">{label}</span>
            <span aria-hidden="true" className="flex gap-1 rounded-2xl rounded-tl-sm border border-border_detail bg-color_sec px-3.5 py-3">
                {[0, 1, 2].map((d) => (
                    <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-color_text_sec motion-reduce:animate-none" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
            </span>
        </div>
    );
}

function MissionCard({ n, covers, c, played, gameName }: { n: number; covers: MissionCovers; c: ChipCopy; played: boolean; gameName: (id: string) => string }) {
    const id = gameOf(n);
    const cover = id ? covers[id] : undefined;
    if (!id || cover === undefined) return null;
    const name = gameName(id);
    return (
        <div className="pl-9">
            <div className="flex max-w-sm items-center gap-3 rounded-2xl border border-border_detail bg-color_sec p-2.5" data-testid="chip-mission">
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
                    {cover ? <Image src={cover} alt="" fill sizes="80px" className="object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-color_accent">{c.missionLabel}</p>
                    <p className="truncate text-sm font-semibold text-color_text">{name}</p>
                    {played ? <p className="text-xs text-emerald-600 dark:text-emerald-400">✓ {c.played}</p> : null}
                </div>
                <Link
                    href={playPath(id)}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                    aria-label={`${c.play} ${name}`}
                >
                    {c.play}
                </Link>
            </div>
        </div>
    );
}

/** "62% of astronauts chose like you", once enough players answered that day. */
function SameLine({ n, choice, c }: { n: number; choice: ChipChoice; c: ChipCopy }) {
    const [share, setShare] = useState<number | null>(null);
    useEffect(() => {
        let live = true;
        fetch(`/api/chip/choices?day=${n}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { counts?: Partial<Record<ChipChoice, number>> | null } | null) => {
                if (live && data?.counts) setShare(sameShare(data.counts, choice));
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [n, choice]);
    if (share === null) return null;
    return <p className="text-center text-xs text-color_text_sec">{fill(c.same, { p: share })}</p>;
}

function EndNote({ c, status }: { c: ChipCopy; status: ChipToday }) {
    if (status.kind === 'done') {
        return (
            <div className="mt-4 rounded-2xl border border-border_detail bg-color_sec p-4 text-center" data-testid="chip-end">
                <p className="text-sm text-color_text">{c.finished}</p>
                <Link
                    href="/journey"
                    className="mt-3 inline-flex min-h-11 items-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                >
                    {c.toJourney}
                </Link>
            </div>
        );
    }
    if (status.kind === 'wait') {
        return (
            <div className="mt-4 text-center" data-testid="chip-end">
                <p className="text-sm font-medium text-color_text">{c.tomorrow}</p>
                <p className="mt-1 text-xs text-color_text_sec">{c.noRush}</p>
            </div>
        );
    }
    return null;
}
