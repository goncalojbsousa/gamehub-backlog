'use client';

import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { POINT_ITEMS } from '@/src/lib/plus-points/points';
import type { PointsState } from '@/src/lib/plus-points/server';
import { PLUS_COPY } from './copy';

type Code = 'vi' | 'en';
type Load = 'loading' | 'ready' | 'hidden' | 'error';

/**
 * Điểm công sức on /plus (docs/nghiep-vu/163 mục 7.4). Only for a signed-in viewer. Swapping takes two
 * clicks: the first asks, the second confirms. Nothing is bought with money here.
 */
export default function PointsPanel({ code, names, signedIn }: { code: Code; names: Record<string, string>; signedIn: boolean }) {
    const c = PLUS_COPY[code].points;
    const player = useOptionalPlayer();
    const [state, setState] = useState<PointsState | null>(null);
    const [load, setLoad] = useState<Load>(signedIn ? 'loading' : 'hidden');
    const [asking, setAsking] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!signedIn) return;
        let cancelled = false;
        (async () => {
            try {
                const res = await fetch('/api/plus/points/sync', { method: 'POST', credentials: 'same-origin' });
                if (!res.ok) throw new Error(String(res.status));
                const next = (await res.json()) as PointsState;
                if (!cancelled) {
                    setState(next);
                    setLoad('ready');
                }
            } catch {
                if (!cancelled) setLoad('error');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [signedIn]);

    async function redeem(id: string) {
        setBusy(id);
        setFailed(false);
        try {
            const res = await fetch('/api/plus/points/redeem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
                credentials: 'same-origin',
            });
            if (!res.ok) throw new Error(String(res.status));
            setState((await res.json()) as PointsState);
            setAsking(null);
            // The Garage reads the swapped items from the player's progress; refresh it so they show there.
            void player?.refresh();
        } catch {
            setFailed(true);
        } finally {
            setBusy(null);
        }
    }

    if (load === 'hidden') return null;

    return (
        <section aria-labelledby="points-title" className="mt-10 rounded-xl border border-border_detail bg-color_sec p-4">
            <h2 id="points-title" className="text-lg font-semibold text-color_text">{c.title}</h2>
            <p className="mt-1 max-w-3xl text-color_text_sec">{c.note}</p>

            {load === 'loading' && <p className="mt-3 text-color_text_sec">{c.loading}</p>}
            {load === 'error' && <p role="alert" className="mt-3 text-color_text_sec">{c.unavailable}</p>}

            {load === 'ready' && state && (
                <>
                    <p className="mt-3 font-semibold tabular-nums text-color_text">{c.balance.replace('{n}', String(state.balance))}</p>
                    <p className="text-sm tabular-nums text-color_text_sec">
                        {c.today.replace('{n}', String(state.earnedToday)).replace('{cap}', String(state.dailyCap))}
                    </p>

                    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(POINT_ITEMS).map(([id, price]) => {
                            const has = state.redeemed.includes(id);
                            const enough = state.balance >= price;
                            return (
                                <li key={id} className="rounded-xl border border-border_detail bg-color_main p-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-semibold text-color_text">{names[id] ?? id}</span>
                                        <span className="whitespace-nowrap text-sm tabular-nums text-color_text_sec">{c.price.replace('{n}', String(price))}</span>
                                    </div>
                                    {has ? (
                                        <p className="mt-2 text-sm font-semibold text-color_accent">{c.redeemed}</p>
                                    ) : asking === id ? (
                                        <div className="mt-2">
                                            <p className="text-sm text-color_text">{c.confirmText.replace('{n}', String(price))}</p>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => redeem(id)}
                                                    disabled={busy !== null}
                                                    className="min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white disabled:opacity-60 dark:text-background"
                                                >
                                                    {c.confirm}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setAsking(null)}
                                                    disabled={busy !== null}
                                                    className="min-h-11 rounded-lg border border-border_detail px-4 text-sm font-semibold text-color_text disabled:opacity-60"
                                                >
                                                    {c.cancel}
                                                </button>
                                            </div>
                                        </div>
                                    ) : enough ? (
                                        <button
                                            type="button"
                                            onClick={() => setAsking(id)}
                                            disabled={busy !== null}
                                            className="mt-2 min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white disabled:opacity-60 dark:text-background"
                                        >
                                            {c.redeem}
                                        </button>
                                    ) : (
                                        <p className="mt-2 text-sm text-color_text_sec">{c.notEnough}</p>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    {failed && <p role="alert" className="mt-3 text-sm text-color_text_sec">{c.failed}</p>}
                </>
            )}
        </section>
    );
}
