'use client';

/**
 * "Vẽ màn đẩy hộp": draw a level, solve it, then share it. A shared link
 * (`?m=` level, `?t=` the sender's moves) opens straight in play.
 */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import {
    MAX_SIDE,
    MIN_SIDE,
    SAMPLES,
    decodeLevel,
    emptyLevel,
    encodeLevel,
    isWon,
    levelProblem,
    move,
    paint,
    resize,
    startOf,
    type Brush,
    type Dir,
    type Level,
    type Position,
} from '@/src/lib/playground/sokoban';
import { readTarget } from '@/src/lib/playground/memory';
import { put, usePlaygroundCopy } from '../copy';
import { PlaygroundShell, ShareBox, card, primary, secondary } from '../shared';

const STORE = 'game9k.playground.dayHop';
const KEEP = 12;
const BRUSHES: { id: Brush; icon: string }[] = [
    { id: 'wall', icon: '🧱' },
    { id: 'box', icon: '📦' },
    { id: 'goal', icon: '🎯' },
    { id: 'player', icon: '🙂' },
    { id: 'floor', icon: '🧽' },
];
const ARROWS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

interface Saved {
    code: string;
    moves: number;
}

function readSaved(): Saved[] {
    try {
        const list: unknown = JSON.parse(localStorage.getItem(STORE) ?? '[]');
        return Array.isArray(list) ? list.filter((s): s is Saved => Boolean(decodeLevel(s?.code)) && Number.isInteger(s?.moves)).slice(0, KEEP) : [];
    } catch {
        return [];
    }
}

/** The squares. In play the pieces come from `pos`, in the editor from the level itself. */
function Board({ level, pos, label, onPaint, onSwipe }: { level: Level; pos: Position; label: string; onPaint?: (index: number) => void; onSwipe?: (dir: Dir) => void }) {
    const from = useRef<{ x: number; y: number } | null>(null);
    const down = (e: PointerEvent<HTMLDivElement>) => {
        from.current = { x: e.clientX, y: e.clientY };
        if (onPaint) {
            e.currentTarget.setPointerCapture(e.pointerId);
            paintAt(e);
        }
    };
    const paintAt = (e: PointerEvent) => {
        const square = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-i]');
        if (square) onPaint?.(Number(square.dataset.i));
    };
    const up = (e: PointerEvent) => {
        const start = from.current;
        from.current = null;
        if (!start || !onSwipe) return;
        const [dx, dy] = [e.clientX - start.x, e.clientY - start.y];
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    };
    return (
        <div
            role="img"
            aria-label={label}
            className="mx-auto grid w-full touch-none select-none gap-px overflow-hidden rounded-lg border border-border_detail bg-border_detail"
            style={{ gridTemplateColumns: `repeat(${level.w}, 1fr)`, maxWidth: level.w * 52, containerType: 'inline-size', '--cell': `${100 / level.w}cqw` } as CSSProperties}
            onPointerDown={down}
            onPointerMove={(e) => onPaint && from.current && paintAt(e)}
            onPointerUp={up}
            onPointerCancel={() => (from.current = null)}
        >
            {level.cells.map((cell, i) => {
                const wall = cell === '#';
                const goal = cell === '.' || cell === '*' || cell === '+';
                const box = pos.boxes.includes(i);
                return (
                    <span
                        key={i}
                        data-i={i}
                        className={`relative flex aspect-square items-center justify-center ${
                            wall ? 'bg-slate-500 dark:bg-slate-600' : box && goal ? 'bg-emerald-200 dark:bg-emerald-800' : 'bg-color_main'
                        }`}
                        style={{ fontSize: 'calc(var(--cell) * 0.62)', lineHeight: 1 }}
                    >
                        {goal && !box ? <span aria-hidden className="absolute h-1/2 w-1/2 rounded-full border-[3px] border-color_accent" /> : null}
                        <span aria-hidden className="relative">{box ? '📦' : pos.player === i ? '🙂' : ''}</span>
                    </span>
                );
            })}
        </div>
    );
}

/** `m` (the level) and `t` (the score to beat) come from a shared link; the page reads them on the server so the level is in the first HTML. */
export function SokobanView({ m = null, t: targetParam = null }: { m?: string | null; t?: string | null }) {
    const c = usePlaygroundCopy();
    const code = m;
    const shared = code ? decodeLevel(code) : null;
    const playable = shared && !levelProblem(shared) ? shared : null;

    const [level, setLevel] = useState<Level>(playable ?? SAMPLES[0]);
    const [mode, setMode] = useState<'edit' | 'play'>(playable ? 'play' : 'edit');
    /** True until the visitor starts changing the level they were sent. */
    const [guest, setGuest] = useState(Boolean(playable));
    const target = guest ? readTarget(targetParam) : null;
    const [brush, setBrush] = useState<Brush>('wall');
    const [history, setHistory] = useState<Position[]>([startOf(level)]);
    const [best, setBest] = useState<Saved | null>(null);
    const [saved, setSaved] = useState<Saved[]>([]);

    useEffect(() => setSaved(readSaved()), []);

    const pos = history[history.length - 1];
    const moves = history.length - 1;
    const won = mode === 'play' && isWon(level, pos);
    const problem = levelProblem(level);
    const levelCode = encodeLevel(level);

    const change = (next: Level) => {
        setLevel(next);
        setHistory([startOf(next)]);
    };

    const go = useCallback(
        (dir: Dir) =>
            setHistory((h) => {
                const now = h[h.length - 1];
                if (isWon(level, now)) return h;
                const next = move(level, now, dir);
                return next ? [...h, next] : h;
            }),
        [level],
    );

    useEffect(() => {
        if (mode !== 'play') return;
        const key = (e: KeyboardEvent) => {
            const dir = ARROWS[e.key];
            if (!dir || (e.target instanceof HTMLElement && e.target.closest('input, textarea, select'))) return;
            e.preventDefault();
            go(dir);
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [mode, go]);

    // Solving is what makes a level shareable; the fewest moves are kept.
    useEffect(() => {
        if (!won) return;
        setBest((b) => (b && b.code === levelCode && b.moves <= moves ? b : { code: levelCode, moves }));
        if (guest) return;
        setSaved((list) => {
            const old = list.find((s) => s.code === levelCode);
            const next = [{ code: levelCode, moves: Math.min(moves, old?.moves ?? moves) }, ...list.filter((s) => s.code !== levelCode)].slice(0, KEEP);
            localStorage.setItem(STORE, JSON.stringify(next));
            return next;
        });
    }, [won, moves, levelCode, guest]);

    const open = (next: Level, how: 'edit' | 'play') => {
        setGuest(false);
        change(next);
        setMode(how);
        window.scrollTo({ top: 0 });
    };
    const forget = (saying: string) => {
        const next = saved.filter((s) => s.code !== saying);
        localStorage.setItem(STORE, JSON.stringify(next));
        setSaved(next);
    };
    const size = (label: string, value: number, set: (n: number) => void) => (
        <label className="flex items-center gap-2 text-sm text-color_text">
            {label}
            <select value={value} onChange={(e) => set(Number(e.target.value))} className="min-h-11 rounded-lg border border-border_detail bg-color_main px-2 py-2 text-base sm:text-sm">
                {Array.from({ length: MAX_SIDE - MIN_SIDE + 1 }, (_, i) => MIN_SIDE + i).map((n) => (
                    <option key={n} value={n}>{n}</option>
                ))}
            </select>
        </label>
    );

    return (
        <PlaygroundShell title={c.sokoTitle} lead={c.sokoLead}>
            {code && !playable ? <p role="alert" className="mt-4 text-sm text-red-600">{c.badLink}</p> : null}
            {guest ? <p className="mt-4 rounded-lg bg-color_sec px-4 py-3 font-medium text-color_text">{target ? put(c.sharedTarget, target) : c.sharedLevel}</p> : null}

            {mode === 'edit' ? (
                <div className={`${card} mt-4`}>
                    <div role="radiogroup" aria-label={c.sokoTitle} className="grid grid-cols-5 gap-1 sm:gap-2">
                        {BRUSHES.map((b) => (
                            <button
                                key={b.id}
                                type="button"
                                role="radio"
                                aria-checked={brush === b.id}
                                onClick={() => setBrush(b.id)}
                                className={`flex min-h-14 flex-col items-center justify-center rounded-lg border text-xs text-color_text sm:text-sm ${brush === b.id ? 'border-color_accent bg-color_hover font-semibold' : 'border-border_detail'}`}
                            >
                                <span aria-hidden className="text-xl">{b.icon}</span>
                                {c.brushes[b.id]}
                            </button>
                        ))}
                    </div>
                    <div className="mt-4">
                        <Board level={level} pos={startOf(level)} label={c.sokoTitle} onPaint={(i) => change(paint(level, i, brush))} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        {size(c.width, level.w, (w) => change(resize(level, w, level.h)))}
                        {size(c.height, level.h, (h) => change(resize(level, level.w, h)))}
                        <button type="button" className={`${primary} ml-auto`} disabled={problem !== null} onClick={() => { setHistory([startOf(level)]); setMode('play'); }}>
                            {c.tryIt}
                        </button>
                    </div>
                    <p aria-live="polite" className="mt-3 text-sm text-color_text_sec">{problem ? c.problems[problem] : c.mustWin}</p>
                </div>
            ) : (
                <div className={`${card} mt-4`}>
                    <div className="mb-3 flex items-center justify-between text-sm">
                        <span aria-live="polite" className="font-semibold text-color_text">{put(c.moves, moves)}</span>
                        <button type="button" className={secondary} onClick={() => { setGuest(false); setMode('edit'); setHistory([startOf(level)]); }}>
                            {guest ? c.remix : c.edit}
                        </button>
                    </div>
                    <Board level={level} pos={pos} label={put(c.moves, moves)} onSwipe={go} />
                    {won ? (
                        <p role="status" className="mt-4 text-center text-lg font-bold text-color_text">🎉 {put(target && moves < target ? c.wonBeat : c.won, moves)}</p>
                    ) : (
                        <div className="mx-auto mt-4 grid w-44 grid-cols-3 gap-1">
                            {(['up', 'left', 'down', 'right'] as Dir[]).map((dir) => (
                                <button
                                    key={dir}
                                    type="button"
                                    aria-label={c.dirs[dir]}
                                    onClick={() => go(dir)}
                                    className={`flex h-12 touch-manipulation items-center justify-center rounded-lg border border-border_detail text-xl text-color_text active:bg-color_hover ${dir === 'up' ? 'col-start-2' : dir === 'left' ? 'col-start-1 row-start-2' : 'row-start-2'}`}
                                >
                                    {{ up: '↑', left: '←', down: '↓', right: '→' }[dir]}
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="mt-4 flex justify-center gap-2">
                        <button type="button" className={secondary} disabled={moves === 0 || won} onClick={() => setHistory((h) => h.slice(0, -1))}>{c.undo}</button>
                        <button type="button" className={secondary} disabled={moves === 0} onClick={() => setHistory([startOf(level)])}>{c.restart}</button>
                    </div>
                </div>
            )}

            {best && best.code === levelCode ? <ShareBox path={`/playground/box-puzzle?m=${best.code}&t=${best.moves}`} text={put(c.sharedTarget, best.moves)} /> : null}

            <section aria-labelledby="pg-samples" className="mt-8">
                <h2 id="pg-samples" className="font-semibold text-color_text">{c.samples}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                    {SAMPLES.map((s, i) => (
                        <button key={i} type="button" className={`${secondary} min-w-11`} onClick={() => open(s, 'play')}>{i + 1}</button>
                    ))}
                    <button type="button" className={secondary} onClick={() => open(emptyLevel(7, 7), 'edit')}>{c.blank}</button>
                </div>
            </section>

            {saved.length > 0 ? (
                <section aria-labelledby="pg-mine" className="mt-8">
                    <h2 id="pg-mine" className="font-semibold text-color_text">{c.mine}</h2>
                    <ul className="mt-2 divide-y divide-border_detail">
                        {saved.map((s) => {
                            const l = decodeLevel(s.code);
                            return l ? (
                                <li key={s.code} className="flex items-center gap-3 py-2">
                                    <button type="button" className="min-w-0 flex-1 py-1 text-left text-color_accent hover:underline" onClick={() => open(l, 'play')}>
                                        {put(c.mineLine, s.moves).replace('{w}', String(l.w)).replace('{h}', String(l.h))}
                                    </button>
                                    <button type="button" className="px-2 py-1 text-sm text-red-600 hover:underline" onClick={() => forget(s.code)}>{c.remove}</button>
                                </li>
                            ) : null;
                        })}
                    </ul>
                </section>
            ) : null}
        </PlaygroundShell>
    );
}
