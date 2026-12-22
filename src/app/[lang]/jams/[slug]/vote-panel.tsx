'use client';

/**
 * Doc 70 §6a · "Người chơi chọn": one vote a day for the whole jam, for a game the player finished a
 * round of. The words come from the server page; the panel asks the server what may be voted for and
 * never shows a count. Nothing here hurries anyone: no countdown, no "last chance".
 */
import { useCallback, useEffect, useState } from 'react';
import type { VoteState } from '@/src/lib/jams/votes';
import type { JamCopy } from './copy';

const BUTTON = 'inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

export function JamVotePanel({ slug, words, games, signIn }: { slug: string; words: JamCopy['vote']; games: Array<{ id: string; title: string }>; signIn: string }) {
    const [state, setState] = useState<VoteState | null>(null);
    const [pick, setPick] = useState('');
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const url = `/api/jams/${slug}/votes`;
    const load = useCallback(async () => {
        const res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' }).catch(() => null);
        if (res?.ok) setState(await res.json());
    }, [url]);
    useEffect(() => {
        void load();
        // Back from a game in the same tab or another one: the game just finished may be voted for.
        const again = () => document.visibilityState === 'visible' && void load();
        document.addEventListener('visibilitychange', again);
        return () => document.removeEventListener('visibilitychange', again);
    }, [load]);

    async function send(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setFailed(false);
        const res = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entryId: pick }) }).catch(() => null);
        setFailed(!res?.ok);
        await load();
        setBusy(false);
    }

    const title = (id: string | null) => games.find((g) => g.id === id)?.title ?? '';
    const choices = games.filter((g) => state?.choices.includes(g.id));
    return (
        <section aria-labelledby="jam-vote" className="mt-8 rounded-xl border border-border_detail bg-color_sec p-5 sm:p-6">
            <h2 id="jam-vote" className="text-xl font-bold text-color_text">
                {words.title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-color_text_sec">{words.lead}</p>
            <div className="mt-3 min-h-11 text-[15px] text-color_text" aria-live="polite">
                {!state ? null : !state.signedIn ? (
                    <div className="flex flex-wrap items-center gap-3">
                        <a href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/jams/${slug}`)}`} className={`${BUTTON} border border-border_detail bg-color_main text-color_text hover:bg-color_hover`}>
                            {signIn}
                        </a>
                        <span className="text-sm text-color_text_sec">{words.signIn}</span>
                    </div>
                ) : state.votedFor ? (
                    <p className="font-semibold">{words.done.replace('{game}', () => title(state.votedFor))}</p>
                ) : state.tooNew ? (
                    <p>{words.tooNew}</p>
                ) : choices.length === 0 ? (
                    <p>{words.none}</p>
                ) : (
                    <form onSubmit={send} className="flex flex-wrap items-center gap-3">
                        <fieldset className="flex flex-wrap gap-2" disabled={busy}>
                            <legend className="sr-only">{words.title}</legend>
                            {choices.map((g) => (
                                <label
                                    key={g.id}
                                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold ${pick === g.id ? 'border-color_accent bg-color_hover text-color_text' : 'border-border_detail bg-color_main text-color_text hover:bg-color_hover'}`}
                                >
                                    <input type="radio" name="jam-vote" value={g.id} checked={pick === g.id} onChange={() => setPick(g.id)} className="h-4 w-4" />
                                    {g.title}
                                </label>
                            ))}
                        </fieldset>
                        <button type="submit" disabled={busy || !pick} className={`${BUTTON} bg-color_accent text-white hover:opacity-90 disabled:opacity-50 dark:text-background`}>
                            {words.send}
                        </button>
                    </form>
                )}
                {failed ? (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                        {words.error}
                    </p>
                ) : null}
            </div>
        </section>
    );
}
