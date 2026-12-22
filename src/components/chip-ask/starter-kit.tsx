'use client';

/**
 * Bộ khởi hành 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md §8): Chip's tool case, on the station page.
 *
 * Free, the same four things for everyone, all shown before it opens, never gone. It is ready once
 * three things are done for Chip (src/lib/chip/asks.ts), counted again from the server's numbers;
 * the things are the player's from then on, opened or not. Opening only shows them; this device
 * remembers that it was put away. No sum of money, no clock, no chance.
 */

import { useEffect, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, setMeta } from '@/src/lib/player/record';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { KIT_ASKS } from '@/src/lib/chip/asks';
import { KIT_ITEMS } from '@/src/lib/chip/station';
import { kitKey } from '@/src/lib/chip/station-keys';
import { useGarageCopy } from '@/src/app/[lang]/chip/garage/copy';
import { useChipAskCopy } from './copy';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const MAIN = `min-h-11 rounded-xl bg-color_accent px-5 font-bold text-white dark:text-background ${FOCUS}`;

const CSS = `
@keyframes kit-shut { to { transform: scaleY(0) } }
@keyframes kit-lift { from { transform: scaleY(0) } to { transform: none } }
@keyframes kit-fly { from { opacity: 0; transform: translateY(var(--from)) scale(.3) } 60% { opacity: 1 } to { opacity: 1; transform: none } }
@keyframes kit-line { from { opacity: 0 } to { opacity: 1 } }
.kit-shut, .kit-lift { transform-origin: 50% 100% }
.kit-shut { animation: kit-shut .25s ease-in .25s both }
.kit-lift { animation: kit-lift .35s ease-out .5s both }
.kit-fly { animation: kit-fly .7s cubic-bezier(.2,.8,.2,1) both }
.kit-line { animation: kit-line .4s ease-out both }
@media (prefers-reduced-motion: reduce) { .kit-case { display: none } .kit-fly, .kit-line { animation: none } }`;

export function StarterKit({ done, onStowed }: { done: number; onStowed?: () => void }) {
    const c = useChipAskCopy();
    const g = useGarageCopy();
    const player = useOptionalPlayer();
    const playerId = player?.identity && !player.identity.ephemeral ? player.identity.playerId : null;
    const [stowed, setStowed] = useState(false);
    const [open, setOpen] = useState(false);
    const ready = done >= KIT_ASKS;
    const have = Math.min(done, KIT_ASKS);

    useEffect(() => {
        if (!playerId) return;
        let live = true;
        getMeta<boolean>(kitKey(playerId))
            .then((v) => live && setStowed(Boolean(v)))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId]);

    const things = [
        { id: 'telescope', art: '/brand/chip-station/telescope.svg', name: c.kit.scope, line: c.kit.scopeWhy },
        ...KIT_ITEMS.map((id) => ({ id, art: `/brand/chip-items/${id}-icon.svg`, name: g.items[id]?.name ?? id, line: g.items[id]?.desc ?? '' })),
    ];

    const stow = () => {
        setOpen(false);
        // Say "put away" once it is written: on a slow phone a reload right after the tap lost it.
        const saved = playerId ? setMeta(kitKey(playerId), true).catch(() => undefined) : Promise.resolve();
        void saved.then(() => setStowed(true));
        onStowed?.();
    };
    const count = c.kit.count.replace('{n}', String(have)).replace('{total}', String(KIT_ASKS));

    return (
        <section aria-labelledby="kit-title" data-testid="starter-kit" className="rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex items-center gap-4">
                <Case className="w-24 shrink-0 sm:w-32" />
                <div className="min-w-0 flex-1">
                    <h2 id="kit-title" className="text-lg font-bold text-color_text">
                        {c.kit.title}
                    </h2>
                    <p className="text-sm text-color_text_sec">{c.kit.lead}</p>
                </div>
            </div>
            {/* Everything inside is shown before it opens. */}
            <ul className="mt-3 grid grid-cols-4 gap-2">
                {things.map((x) => (
                    <li key={x.id} className="flex min-w-0 flex-col items-center rounded-xl bg-background p-2 text-center">
                        {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                        <img src={x.art} alt="" width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 object-contain" />
                        <span className="mt-1 text-xs font-medium leading-tight text-color_text">{x.name}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                {ready ? (
                    <p className="font-semibold text-color_text">{stowed ? `✓ ${c.kit.stowed}` : c.kit.ready}</p>
                ) : (
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-color_text" data-testid="kit-count">
                            {count}
                        </p>
                        <div aria-hidden className="mt-1 flex gap-1">
                            {Array.from({ length: KIT_ASKS }, (_, i) => (
                                <span key={i} className={`h-2 flex-1 rounded-full ${i < have ? 'bg-color_accent' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                            ))}
                        </div>
                        <p className="mt-1 text-xs text-color_text_sec">{c.kit.always}</p>
                    </div>
                )}
                {ready ? (
                    <button type="button" onClick={() => setOpen(true)} className={stowed ? `min-h-11 rounded-xl border border-border_detail bg-background px-4 text-sm font-semibold text-color_text ${FOCUS}` : MAIN}>
                        {stowed ? c.kit.again : c.kit.open}
                    </button>
                ) : null}
            </div>
            {open ? <Opened title={c.kit.title} stow={c.kit.stow} things={things} onStow={stow} /> : null}
        </section>
    );
}

function Case({ className, opening = false }: { className: string; opening?: boolean }) {
    return (
        <span aria-hidden className={`relative block ${className}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
            <img src="/brand/chip-station/kit-lid.svg" alt="" width={200} height={84} decoding="async" className={`block w-full ${opening ? 'kit-shut' : ''}`} />
            {/* The lid swings back: its outside folds away, then its inside stands up behind the case. */}
            {opening ? (
                // eslint-disable-next-line @next/next/no-img-element -- a small SVG
                <img src="/brand/chip-station/kit-inside.svg" alt="" width={200} height={84} className="kit-lift absolute inset-x-0 top-0 block w-full" />
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
            <img src="/brand/chip-station/kit-base.svg" alt="" width={200} height={76} decoding="async" className="relative -mt-[3%] block w-full" />
        </span>
    );
}

function Opened({ title, stow, things, onStow }: { title: string; stow: string; things: { id: string; art: string; name: string; line: string }[]; onStow: () => void }) {
    const button = useRef<HTMLButtonElement>(null);
    const close = useRef(onStow);
    close.current = onStow;
    useScrollLock(true);
    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        button.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Tab') e.preventDefault(); // one button in here
            if (e.key === 'Escape') close.current();
        };
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            before?.focus?.();
        };
    }, []);
    return (
        <div role="dialog" aria-modal="true" aria-labelledby="kit-open-title" data-testid="kit-open" className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-black/60">
            <style>{CSS}</style>
            <div className="flex min-h-[100dvh] items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl bg-background p-5 shadow-2xl">
                    <h2 id="kit-open-title" className="text-center text-xl font-bold text-color_text">
                        {title}
                    </h2>
                    <div className="kit-case mt-2 flex justify-center">
                        <Case className="w-44" opening />
                    </div>
                    <ul className="mt-2">
                        {/* The farthest flies first, so none crosses a place already filled. */}
                        {things.map((x, i) => (
                            <li key={x.id} className="flex items-center gap-3 py-1.5">
                                <span
                                    aria-hidden
                                    className="kit-fly flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-200 p-1.5 dark:bg-slate-400/80"
                                    style={{ '--from': `${-80 - i * 68}px`, animationDelay: `${0.8 + (things.length - 1 - i) * 0.35}s` } as React.CSSProperties}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                                    <img src={x.art} alt="" width={48} height={48} className="h-full w-full object-contain" />
                                </span>
                                <span className="kit-line min-w-0" style={{ animationDelay: `${1.2 + (things.length - 1 - i) * 0.35}s` }}>
                                    <span className="block font-semibold leading-tight text-color_text">{x.name}</span>
                                    <span className="block text-sm text-color_text_sec">{x.line}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                    <button ref={button} type="button" onClick={onStow} className={`${MAIN} mt-3 w-full`}>
                        {stow}
                    </button>
                </div>
            </div>
        </div>
    );
}
