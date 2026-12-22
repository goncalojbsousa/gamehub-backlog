'use client';

/**
 * "Đèn pin của Chip không sáng" (docs/nghiep-vu/75-sua-tram-9kship.md §7.1): one wire is off the
 * battery. Put it back, by dragging its end or with the button, and the bulb lights at once; take it
 * off and the bulb goes out. Mended once, it is "Đã sửa" for good: the wire is then only a switch to
 * try. Battery only, and the line about wall sockets is always on the card.
 *
 * On /chip and /chip/station, not on the home page. Everything stays on this device (IndexedDB
 * `chipLamp:<playerId>`); no request, no score, nothing opens or closes with it.
 */

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, setMeta } from '@/src/lib/player/record';
import { lampKey } from '@/src/lib/chip/station-keys';
import { useChipAskCopy } from './copy';

/** The drawing's units, the battery's + end, and where the loose end hangs. */
const W = 320;
const H = 210;
const PLUS = { x: 222, y: 172 };
const LOOSE = { x: 286, y: 178 };
/** Let go this close to the battery and the wire holds. */
const SNAP = 34;

const CSS = `
@keyframes lamp-run { to { stroke-dashoffset: -18 } }
.lamp-run { animation: lamp-run .9s linear infinite }
@media (prefers-reduced-motion: reduce) { .lamp-run { animation: none } }`;

export function LampAsk({ where, className = '' }: { where: 'chip' | 'station'; className?: string }) {
    const c = useChipAskCopy().lamp;
    const { locale } = useLanguage();
    const identity = useOptionalPlayer()?.identity ?? null;
    const playerId = identity && !identity.ephemeral ? identity.playerId : null;
    /** Mended on an earlier visit; undefined until read. */
    const [before, setBefore] = useState<boolean | undefined>(undefined);
    const [fixed, setFixed] = useState(false);
    const [on, setOn] = useState(false);
    const [touched, setTouched] = useState(false);
    /** The loose end while it is dragged. */
    const [held, setHeld] = useState<{ x: number; y: number } | null>(null);
    const box = useRef<HTMLDivElement>(null);
    const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

    useEffect(() => {
        if (!identity) return;
        let live = true;
        const show = (mended: boolean) => {
            if (!live) return;
            setBefore(mended);
            setFixed(mended);
            setOn(mended);
        };
        if (!playerId) show(false);
        else getMeta<boolean>(lampKey(playerId)).then((v) => show(Boolean(v)), () => show(false));
        return () => {
            live = false;
        };
    }, [identity, playerId]);

    // Mended before: the station keeps it, Chip's own page has nothing left to ask.
    if (before === undefined || (before && where === 'chip')) return null;

    const put = (join: boolean) => {
        setTouched(true);
        setOn(join);
        if (!join || fixed) return;
        // "Đã sửa" once it is written, so a reload right after keeps it; the bulb does not wait.
        const saved = playerId ? setMeta(lampKey(playerId), true).catch(() => undefined) : Promise.resolve();
        void saved.then(() => setFixed(true));
    };

    const at = (e: PointerEvent) => {
        const r = box.current!.getBoundingClientRect();
        const clamp = (v: number, max: number) => Math.max(8, Math.min(max - 8, v));
        return { x: clamp(((e.clientX - r.left) / r.width) * W, W), y: clamp(((e.clientY - r.top) / r.height) * H, H) };
    };
    const near = (p: { x: number; y: number }) => Math.hypot(p.x - PLUS.x, p.y - PLUS.y) <= SNAP;
    const down = (e: PointerEvent<HTMLSpanElement>) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, moved: false };
    };
    const move = (e: PointerEvent) => {
        const d = drag.current;
        if (!d) return;
        if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
        d.moved = true;
        const p = at(e);
        setHeld(p);
        // The bulb follows the hand: off as soon as the end leaves the battery.
        if (on && !near(p)) put(false);
    };
    const up = (e: PointerEvent) => {
        const d = drag.current;
        drag.current = null;
        setHeld(null);
        if (!d) return;
        // A plain tap on the end does what the button does.
        const join = d.moved ? near(at(e)) : !on;
        if (join !== on) put(join);
    };
    const cancel = () => {
        drag.current = null;
        setHeld(null);
    };

    const end = held ?? (on ? PLUS : LOOSE);
    return (
        <article data-testid="ask-lamp" aria-labelledby={`lamp-${where}`} className={`min-w-0 rounded-2xl border border-border_detail bg-color_sec p-4 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-center sm:gap-5 ${className}`}>
            <style>{CSS}</style>
            <div ref={box} dir="ltr" className="relative w-full select-none overflow-hidden rounded-xl bg-[#1b2246]" style={{ aspectRatio: `${W} / ${H}` }}>
                <Circuit on={on} end={end} label={on ? c.artOn : c.artOff} volts={`${(1.5).toLocaleString(locale)} V`} />
                {/* The button below is the same action for keys and screen readers. */}
                <span
                    aria-hidden
                    data-testid="lamp-end"
                    onPointerDown={down}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={cancel}
                    className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full active:cursor-grabbing"
                    style={{ left: `${(end.x / W) * 100}%`, top: `${(end.y / H) * 100}%` }}
                />
            </div>
            <div className="mt-3 min-w-0 sm:mt-0">
                <p className={`text-xs font-semibold uppercase tracking-wide ${fixed ? 'text-emerald-700 dark:text-emerald-400' : 'text-color_text_sec'}`}>{fixed ? `✓ ${c.fixed}` : c.kicker}</p>
                <h3 id={`lamp-${where}`} className="font-bold leading-snug text-color_text">
                    {fixed ? c.titleFixed : c.title}
                </h3>
                <p role="status" className="mt-0.5 text-sm text-color_text">
                    {on ? c.closed : touched || fixed ? c.opened : c.task}
                </p>
                <button
                    type="button"
                    onClick={() => put(!on)}
                    className={`mt-3 min-h-11 w-full rounded-xl px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:w-auto ${
                        on ? 'border border-border_detail bg-background text-color_text' : 'bg-color_accent text-white dark:text-background'
                    }`}
                >
                    {on ? c.off : c.join}
                </button>
                {fixed ? <p className="mt-2 text-sm text-color_text_sec">{c.life}</p> : null}
                <p data-testid="lamp-safety" className="mt-3 rounded-lg border border-amber-500/60 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
                    ⚠️ {c.safety}
                </p>
            </div>
        </article>
    );
}

/** − end → screw case of the bulb; tip under the bulb → the loose end. Own drawing. */
function Circuit({ on, end, label, volts }: { on: boolean; end: { x: number; y: number }; label: string; volts: string }) {
    const left = 'M160 108 V126 H252';
    const loose = `C 304 126, ${Math.max(end.x + 44, 266)} ${end.y}, ${end.x} ${end.y}`;
    const wire = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    return (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="absolute inset-0 h-full w-full">
            <defs>
                <linearGradient id="lamp-beam" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#ffe27a" stopOpacity=".85" />
                    <stop offset="1" stopColor="#ffe27a" stopOpacity=".12" />
                </linearGradient>
            </defs>
            {on ? <path data-testid="lamp-beam" d="M118 40 L84 0 H236 L202 40 Z" fill="url(#lamp-beam)" /> : null}
            {/* The torch's reflector, cut open so the bulb shows. */}
            <path d="M142 88 L112 38 H208 L178 88 Z" fill={on ? '#fff3bf' : '#3a4478'} stroke="#8d9ad6" strokeWidth="4" strokeLinejoin="round" />
            {/* Bulb: glass, filament, screw case, insulator, tip. */}
            <path d="M151 84 C151 76 141 71 141 59 A19 19 0 1 1 179 59 C179 71 169 76 169 84 Z" fill={on ? '#ffd84a' : '#dfe6ff'} stroke="#131A3F" strokeWidth="2.5" />
            <path d="M155 84 V66 L158 60 L160 66 L162 60 L165 66 V84" fill="none" stroke={on ? '#ff7a1a' : '#5a6494'} strokeWidth="2" strokeLinejoin="round" />
            <rect x="149" y="83" width="22" height="17" rx="2" fill="#c3cbe6" stroke="#131A3F" strokeWidth="2.5" />
            <path d="M149 89 L171 91 M149 95 L171 97" stroke="#131A3F" strokeWidth="1.5" />
            <path d="M152 100 H168 L164 106 H156 Z" fill="#131A3F" stroke="#8d9ad6" strokeWidth="1" />
            <circle cx="160" cy="108" r="3.5" fill="#e8b04a" />
            {/* Wires. */}
            <path d="M98 172 H44 V92 H149" {...wire} stroke="#4f8cff" strokeWidth="6" />
            <path d={`${left} ${loose}`} {...wire} stroke="#ff6b5e" strokeWidth="6" />
            {/* Battery: flat − end on the left, + end with its bump on the right. */}
            <rect x="98" y="152" width="112" height="40" rx="5" fill="#2b2f45" stroke="#0b1030" strokeWidth="2" />
            <path d="M172 152 H205 a5 5 0 0 1 5 5 V187 a5 5 0 0 1 -5 5 H172 Z" fill="#f2a63b" />
            <rect x="210" y="163" width="8" height="18" rx="2" fill="#d7dcf0" />
            <g fill="#fff" fontFamily="inherit" fontWeight="800" textAnchor="middle">
                <text x="111" y="178" fontSize="18">−</text>
                <text x="142" y="177" fontSize="14">{volts}</text>
                <text x="194" y="178" fontSize="18" fill="#131A3F">+</text>
            </g>
            {/* The way of the current: from +, through the bulb, back to −. */}
            {on ? (
                <g {...wire} stroke="#fff6c9" strokeWidth="3" strokeDasharray="1 17">
                    <path className="lamp-run" d={`M${end.x} ${end.y} C ${Math.max(end.x + 44, 266)} ${end.y}, 304 126, 252 126 H160 V108`} />
                    <path className="lamp-run" d="M149 92 H44 V172 H98" />
                </g>
            ) : null}
            {on ? null : <circle cx={PLUS.x} cy={PLUS.y} r="13" fill="none" stroke="#ffd84a" strokeWidth="2.5" strokeDasharray="5 5" />}
            <circle cx={end.x} cy={end.y} r="9" fill="#e8b04a" stroke="#fff" strokeWidth="2.5" />
        </svg>
    );
}
