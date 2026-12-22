'use client';

/**
 * Doc 79 · "So hai bài": two games side by side as "Bài A" and "Bài B" (one at a time behind two buttons on a
 * phone), one choice per criterion, and the names only once every pair is compared. The page never holds a title,
 * studio or address before that: each frame opens an address of ours that sends it on to the game.
 * One game runs at a time, so two sounds never mix.
 */
import { useCallback, useEffect, useState } from 'react';
import type { PairSide, PairState } from '@/src/lib/jams/pairs';
import { JUDGE_CRITERIA, PAIR_PICKS, type JudgeCriterion, type PairPick, type PairPicks } from '@/src/lib/jams/rules';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import type { JudgingWords } from './words';

const SIDES: readonly PairSide[] = ['A', 'B'];
const BOX = 'rounded-xl border border-border_detail bg-color_sec p-4';
const BTN = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_main px-4 text-sm font-semibold text-color_text hover:bg-color_hover disabled:opacity-50';
const MAIN = 'inline-flex min-h-11 items-center justify-center rounded-lg bg-color_accent px-5 text-sm font-semibold text-white disabled:opacity-50 dark:text-background';
const QUIET = 'min-h-11 text-left text-sm font-medium text-color_text_sec underline disabled:opacity-50';

export function PairBoard({ slug, w, both, onFinished, onRecused }: { slug: string; w: JudgingWords; both: boolean; onFinished: (yes: boolean) => void; onRecused: () => void }) {
    const [state, setState] = useState<PairState | null>(null);
    const [failed, setFailed] = useState(false);
    const [picks, setPicks] = useState<Partial<PairPicks>>({});
    /** This pair is answered; the next one waits for a press. */
    const [sent, setSent] = useState(false);
    const [opened, setOpened] = useState<Record<PairSide, boolean>>({ A: false, B: false });
    const [playing, setPlaying] = useState<PairSide | null>(null);
    const [tab, setTab] = useState<PairSide>('A');
    const [full, setFull] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);
    useScrollLock(full);

    const load = useCallback(async () => {
        const res = await fetch(`/api/jams/${slug}/pairs`, { method: 'POST', credentials: 'same-origin' }).catch(() => null);
        const next: PairState | null = res?.ok ? await res.json() : null;
        setFailed(!next);
        if (!next) return;
        setState(next);
        onFinished(!next.pair);
        setSent(false);
        setPicks({});
        setOpened({ A: false, B: false });
        setPlaying(null);
        setTab('A');
        setError(false);
    }, [slug, onFinished]);
    useEffect(() => {
        void load();
    }, [load]);
    useEffect(() => {
        if (!full) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [full]);

    const pair = state?.pair ?? null;
    async function send(body: object): Promise<boolean> {
        if (!pair) return false;
        setBusy(true);
        setError(false);
        const res = await fetch(`/api/jams/${slug}/pairs/${pair.id}`, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
        setBusy(false);
        setError(!res?.ok);
        return Boolean(res?.ok);
    }
    async function answer() {
        if (!(await send({ picks }))) return;
        setPlaying(null);
        setSent(true);
        window.scrollTo({ top: 0 });
    }
    const say = (text: string, side: PairSide) => text.replace('{side}', side);
    const criteria: Record<JudgeCriterion, [string, string]> = { judgeScore: [w.overall, w.judgeHint], themeScore: [w.themeMark, w.themeHint] };
    const pickName = (p: PairPick) => (p === 'TIE' ? w.tie : say(w.sideName, p));
    const ready = JUDGE_CRITERIA.every((k) => picks[k]) && opened.A && opened.B;

    if (failed && !state)
        return (
            <p role="alert" className={BOX}>
                {w.failed}
            </p>
        );
    if (!state) return <div className={`${BOX} min-h-40`} aria-busy="true" />;
    const formula = (
        <details className={`${BOX} mt-4`}>
            <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-color_text">{w.pairFormula}</summary>
            <p className="max-w-3xl text-sm leading-relaxed text-color_text_sec">{w.pairFormulaText}</p>
            {both ? <p className="mt-2 text-sm text-color_text_sec">{w.pairFormulaBoth}</p> : null}
        </details>
    );
    const chosen = (from: Partial<PairPicks>) => (
        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-color_text">
            <dt className="w-full font-semibold">{w.pairChose}</dt>
            {JUDGE_CRITERIA.map((k) => (
                <dd key={k}>
                    {criteria[k][0]}: <strong>{pickName(from[k] ?? 'TIE')}</strong>
                </dd>
            ))}
        </dl>
    );
    if (!pair)
        return (
            <section data-testid="pair-history">
                <p className={`${BOX} font-semibold text-color_text`}>{state.done ? w.pairAllDone.replace('{done}', String(state.done)) : w.empty}</p>
                {state.history?.length ? (
                    <>
                        <h2 className="mb-3 mt-6 text-xl font-bold text-color_text">{w.pairHistory}</h2>
                        <ol className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                            {state.history.map((h) => (
                                <li key={h.id} className={`${BOX} min-w-0`}>
                                    <div className="mb-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
                                        {SIDES.map((s) => (
                                            <div key={s} className="min-w-0 text-sm">
                                                <p className="font-semibold text-color_text_sec">{say(w.sideName, s)}</p>
                                                <a href={h.sides[s].href} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center break-words text-lg font-bold leading-tight text-color_text underline">
                                                    {h.sides[s].title}
                                                </a>
                                                <p className="text-color_text_sec">{w.by.replace('{studio}', () => h.sides[s].studio)}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {chosen(h.picks)}
                                </li>
                            ))}
                        </ol>
                    </>
                ) : null}
                {formula}
            </section>
        );
    if (sent)
        return (
            <section data-testid="pair-sent" aria-live="polite" className={`${BOX} flex flex-wrap items-center justify-between gap-4`}>
                <div className="grid gap-3">
                    {chosen(picks)}
                    <p className="text-sm text-color_text_sec">{w.pairSaved}</p>
                    {failed ? (
                        <p role="alert" className="text-sm font-semibold text-red-600">
                            {w.failed}
                        </p>
                    ) : null}
                </div>
                <button type="button" onClick={() => void load()} className={MAIN}>
                    {w.pairNext}
                </button>
            </section>
        );

    return (
        <section data-testid="pair-board">
            <p className="mb-3 text-sm font-semibold text-color_text">{w.pairProgress.replace('{done}', String(state.done)).replace('{left}', String(state.left))}</p>
            <div className="mb-3 grid grid-cols-2 gap-2 lg:hidden">
                {SIDES.map((s) => (
                    <button key={s} type="button" aria-pressed={tab === s} onClick={() => setTab(s)} className={`min-h-11 rounded-lg border text-sm font-semibold ${tab === s ? 'border-transparent bg-color_reverse text-color_main' : 'border-border_detail bg-color_sec text-color_text'}`}>
                        {say(w.sideName, s)}
                        {opened[s] ? ` · ${w.pairOpened}` : ''}
                    </button>
                ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
                {SIDES.map((s) => {
                    const on = playing === s;
                    const big = on && full;
                    return (
                        <article key={s} aria-label={say(w.sideName, s)} className={`${BOX} min-w-0 ${tab === s ? '' : 'max-lg:hidden'}`}>
                            <div className="mb-3 flex min-h-11 items-center justify-between gap-3 max-lg:hidden">
                                <h2 className="text-xl font-extrabold text-color_text">{say(w.sideName, s)}</h2>
                                {opened[s] ? <span className="text-sm text-color_text_sec">{w.pairOpened}</span> : null}
                            </div>
                            {/* The frame keeps its place in the page when it fills the screen, so the game does not restart. */}
                            <div className={big ? 'fixed inset-0 z-[100] flex h-[100dvh] flex-col bg-black pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]' : 'h-[52dvh] min-h-80 overflow-hidden rounded-lg border border-border_detail bg-color_main'}>
                                {big ? (
                                    <button type="button" onClick={() => setFull(false)} className="flex min-h-11 items-center justify-end px-4 text-sm font-semibold text-white">
                                        ✕ {w.pairExit}
                                    </button>
                                ) : null}
                                {on ? (
                                    <iframe
                                        src={`/api/jams/${slug}/pairs/${pair.id}/play?side=${s}`}
                                        title={say(w.sideName, s)}
                                        sandbox={pair.sandbox[s]}
                                        allow="autoplay; fullscreen; gamepad"
                                        referrerPolicy="no-referrer"
                                        className="h-full min-h-0 w-full flex-1 border-0"
                                    />
                                ) : (
                                    <div className="grid h-full place-items-center p-4">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPlaying(s);
                                                setOpened((o) => ({ ...o, [s]: true }));
                                            }}
                                            className={opened[s] ? BTN : MAIN}
                                        >
                                            ▶ {say(w.pairPlay, s)}
                                        </button>
                                    </div>
                                )}
                            </div>
                            {on ? (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <button type="button" onClick={() => setFull(true)} className={BTN}>
                                        {w.pairFull}
                                    </button>
                                    <button type="button" onClick={() => setPlaying(null)} className={BTN}>
                                        {w.pairStop}
                                    </button>
                                </div>
                            ) : null}
                        </article>
                    );
                })}
            </div>

            <form
                className={`${BOX} mt-4`}
                onSubmit={(e) => {
                    e.preventDefault();
                    if (ready) void answer();
                }}
            >
                <h2 className="text-lg font-bold text-color_text">{w.better}</h2>
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                    {JUDGE_CRITERIA.map((k) => (
                        <fieldset key={k} disabled={busy} className="min-w-0">
                            <legend className="text-sm font-semibold text-color_text">
                                {criteria[k][0]}
                                <span className="block text-xs font-normal leading-snug text-color_text_sec">{criteria[k][1]}</span>
                            </legend>
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                {PAIR_PICKS.map((p) => (
                                    <label key={p} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-1 text-center text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${picks[k] === p ? 'border-transparent bg-color_reverse text-color_main' : 'border-border_detail bg-color_main text-color_text hover:bg-color_hover'}`}>
                                        <input type="radio" name={`pick-${k}`} value={p} checked={picks[k] === p} onChange={() => setPicks((v) => ({ ...v, [k]: p }))} className="sr-only" />
                                        {pickName(p)}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <button type="submit" disabled={!ready || busy} className={MAIN}>
                        {w.pairSend}
                    </button>
                    <p className="text-sm text-color_text_sec">{opened.A && opened.B ? w.pairLocks : w.pairOpenBoth}</p>
                    {error ? (
                        <p role="alert" className="text-sm font-semibold text-red-600">
                            {w.error}
                        </p>
                    ) : null}
                </div>
                <div className="mt-3 flex flex-col gap-x-6 border-t border-border_detail pt-2 sm:flex-row sm:flex-wrap">
                    {SIDES.map((s) => (
                        <button key={s} type="button" disabled={busy} onClick={async () => window.confirm(say(w.pairTiesAsk, s)) && (await send({ recuse: s })) && onRecused()} className={QUIET}>
                            {say(w.pairTies, s)}
                        </button>
                    ))}
                    <button type="button" disabled={busy} onClick={async () => window.confirm(w.pairSkipAsk) && (await send({ skip: true })) && void load()} className={QUIET}>
                        {w.pairSkip}
                    </button>
                </div>
            </form>
            {formula}
        </section>
    );
}
