'use client';

/**
 * Kéo "Trước / Sau" (docs/nghiep-vu/75-sua-tram-9kship.md §4.2): two pictures of the same thing in one
 * frame, a handle to drag between them. Mouse, touch (up and down still scrolls the page) and keys:
 * ← → 5 %, with Shift 1 %, Home and End. Starts in the middle and never moves by itself; no request,
 * no library.
 *
 *   <BeforeAfter
 *       label="Kính thiên văn: trước và sau"
 *       before={<img src="…-broken.svg" alt="" className="h-full w-full object-contain" />}
 *       after={<img src="….svg" alt="" className="h-full w-full object-contain" />}
 *       beforeLabel="Lúc hỏng" afterLabel="Đã sửa"
 *       ratio={4 / 3}
 *   />
 *
 * Both pictures get the whole frame, so give them the same size and crop. The left side is always
 * "before", in right-to-left languages too.
 */

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

export interface BeforeAfterProps {
    /** What the slider compares, for screen readers. */
    label: string;
    before: ReactNode;
    after: ReactNode;
    beforeLabel: string;
    afterLabel: string;
    /** Width / height of the frame. */
    ratio?: number;
    className?: string;
}

const TAG = 'pointer-events-none absolute bottom-2 max-w-[45%] truncate rounded-full bg-[#131A3F]/85 px-2.5 py-1 text-xs font-semibold text-white';

export function BeforeAfter({ label, before, after, beforeLabel, afterLabel, ratio = 4 / 3, className = '' }: BeforeAfterProps) {
    const [at, setAt] = useState(50);
    const frame = useRef<HTMLDivElement>(null);
    const handle = useRef<HTMLDivElement>(null);
    const put = (v: number) => setAt(Math.round(Math.max(0, Math.min(100, v))));

    const follow = (e: PointerEvent) => {
        const r = frame.current?.getBoundingClientRect();
        if (r?.width) put(((e.clientX - r.left) / r.width) * 100);
    };
    const down = (e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        handle.current?.focus({ preventScroll: true });
        follow(e);
    };
    const onKey = (e: KeyboardEvent) => {
        const step = e.shiftKey ? 1 : 5;
        const next = { ArrowLeft: at - step, ArrowDown: at - step, ArrowRight: at + step, ArrowUp: at + step, Home: 0, End: 100 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        put(next);
    };

    return (
        <div
            ref={frame}
            dir="ltr"
            data-testid="before-after"
            onPointerDown={down}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && follow(e)}
            onDragStart={(e) => e.preventDefault()}
            className={`relative w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-xl ${className}`}
            style={{ aspectRatio: ratio }}
        >
            <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
                {after}
            </div>
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
                {before}
            </div>
            <span className={`${TAG} left-2`}>{beforeLabel}</span>
            <span className={`${TAG} right-2`}>{afterLabel}</span>
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(19,26,63,.6)]" style={{ left: `${at}%` }} />
            <div
                ref={handle}
                role="slider"
                tabIndex={0}
                aria-label={label}
                aria-orientation="horizontal"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={at}
                aria-valuetext={`${beforeLabel} ${at}%, ${afterLabel} ${100 - at}%`}
                onKeyDown={onKey}
                className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#131A3F] bg-white text-lg font-bold text-[#131A3F] shadow-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                // Kept inside the frame at both ends, so it can always be caught again.
                style={{ left: `clamp(22px, ${at}%, calc(100% - 22px))` }}
            >
                <span aria-hidden>↔</span>
            </div>
        </div>
    );
}
