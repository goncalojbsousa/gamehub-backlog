'use client';

/** "Bộ lật thẻ của tôi": pick pictures, play the deck, send it (`?e=` deck, `?t=` the sender's turns). */

import { useEffect, useState } from 'react';
import { MAX_PAIRS, MIN_PAIRS, PALETTE, deal, decodeDeck, encodeDeck, readTarget } from '@/src/lib/playground/memory';
import { put, usePlaygroundCopy } from '../copy';
import { PlaygroundShell, ShareBox, card, primary, secondary } from '../shared';

/** `e` (the deck) and `t` (the score to beat) come from a shared link; the page reads them on the server so the page is in the first HTML. */
export function MemoryView({ e = null, t: targetParam = null }: { e?: string | null; t?: string | null }) {
    const c = usePlaygroundCopy();
    const sent = decodeDeck(e);
    const [guest, setGuest] = useState(Boolean(sent));
    const target = guest ? readTarget(targetParam) : null;
    const [picks, setPicks] = useState<number[]>(sent ?? [0, 1, 18, 30]);
    /** null while choosing pictures. Dealt on the device only, so the server never renders a different order. */
    const [cards, setCards] = useState<number[] | null>(null);
    const [up, setUp] = useState<number[]>([]);
    const [found, setFound] = useState<number[]>([]);
    const [turns, setTurns] = useState(0);
    const [best, setBest] = useState<{ code: string; turns: number } | null>(null);

    const start = (deck: number[]) => {
        setCards(deal(deck));
        setUp([]);
        setFound([]);
        setTurns(0);
    };
    useEffect(() => {
        if (guest) start(picks);
        // Only once, for a deck that came in the link.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const code = encodeDeck(picks);
    const won = cards !== null && found.length === picks.length;

    const flip = (i: number) => {
        if (!cards || up.length === 2 || up.includes(i) || found.includes(cards[i])) return;
        const next = [...up, i];
        setUp(next);
        if (next.length < 2) return;
        setTurns((n) => n + 1);
        if (cards[next[0]] === cards[next[1]]) {
            setFound((f) => [...f, cards[i]]);
            setUp([]);
        }
    };
    useEffect(() => {
        if (up.length !== 2) return;
        const timer = setTimeout(() => setUp([]), 800);
        return () => clearTimeout(timer);
    }, [up]);
    useEffect(() => {
        if (won) setBest((b) => (b && b.code === code && b.turns <= turns ? b : { code, turns }));
    }, [won, code, turns]);

    const toggle = (n: number) => setPicks((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length < MAX_PAIRS ? [...p, n] : p));
    const surprise = () => setPicks([...new Set(deal(PALETTE.map((_, i) => i)))].slice(0, 6));

    return (
        <PlaygroundShell title={c.memTitle} lead={c.memLead}>
            {guest ? <p className="mt-4 rounded-lg bg-color_sec px-4 py-3 font-medium text-color_text">{target ? put(c.memTarget, target) : c.memShared}</p> : null}

            {cards === null ? (
                <div className={`${card} mt-4`}>
                    <div className="grid grid-cols-6 gap-1 sm:grid-cols-8 sm:gap-2">
                        {PALETTE.map((picture, n) => (
                            <button
                                key={picture}
                                type="button"
                                aria-pressed={picks.includes(n)}
                                aria-label={picture}
                                onClick={() => toggle(n)}
                                className={`flex aspect-square items-center justify-center rounded-lg border-2 text-2xl sm:text-3xl ${picks.includes(n) ? 'border-color_accent bg-color_hover' : 'border-transparent bg-color_main'}`}
                            >
                                {picture}
                            </button>
                        ))}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span aria-live="polite" className="mr-auto text-sm text-color_text_sec">{put(c.picked, picks.length)}</span>
                        <button type="button" className={secondary} onClick={() => setPicks([])}>{c.clear}</button>
                        <button type="button" className={secondary} onClick={surprise}>{c.surprise}</button>
                        <button type="button" className={primary} disabled={picks.length < MIN_PAIRS} onClick={() => start(picks)}>{c.tryIt}</button>
                    </div>
                </div>
            ) : (
                <div className={`${card} mt-4`}>
                    <div className="mb-3 flex items-center justify-between text-sm">
                        <span aria-live="polite" className="font-semibold text-color_text">{put(c.flips, turns)}</span>
                        <button type="button" className={secondary} onClick={() => { setGuest(false); setCards(null); }}>{guest ? c.own : c.edit}</button>
                    </div>
                    <div className={`mx-auto grid max-w-md gap-2 ${cards.length <= 6 ? 'grid-cols-3' : cards.length <= 16 ? 'grid-cols-4' : 'grid-cols-5'}`}>
                        {cards.map((picture, i) => {
                            const open = up.includes(i) || found.includes(picture);
                            return (
                                <button
                                    key={i}
                                    type="button"
                                    aria-label={open ? PALETTE[picture] : put(c.card, i + 1)}
                                    onClick={() => flip(i)}
                                    className={`flex aspect-square touch-manipulation items-center justify-center rounded-lg text-3xl transition-colors sm:text-4xl ${
                                        found.includes(picture) ? 'bg-emerald-200 dark:bg-emerald-800' : open ? 'border border-border_detail bg-color_main' : 'bg-color_accent'
                                    }`}
                                >
                                    <span aria-hidden>{open ? PALETTE[picture] : ''}</span>
                                </button>
                            );
                        })}
                    </div>
                    {won ? <p role="status" className="mt-4 text-center text-lg font-bold text-color_text">🎉 {put(target && turns < target ? c.memBeat : c.memWon, turns)}</p> : null}
                    <div className="mt-4 flex justify-center">
                        <button type="button" className={secondary} onClick={() => start(picks)}>{c.restart}</button>
                    </div>
                </div>
            )}

            {best && best.code === code ? <ShareBox path={`/playground/memory-cards?e=${best.code}&t=${best.turns}`} text={put(c.memTarget, best.turns)} /> : null}
        </PlaygroundShell>
    );
}
