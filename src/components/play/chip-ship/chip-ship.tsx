'use client'

import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type PointerEvent } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { CHIP_SHIP_KEY, SHIP_BUSY_ATTR, SHIP_EVENT, SHIP_KEYS, newGesture, type ShipGesture } from './gesture';
import type { ShipPlayProps } from './ship-play';

/**
 * 9KShip ở góc (chủ dự án 20/12/2026): Chip ngồi trên 9KShip ở góc dưới bên
 * trái của trang chủ và /play. Kéo ngược phi thuyền như ná cao su rồi thả: một
 * ngôi sao bay tới ô game đang thấy trên màn hình mà đường nhắm chỉ vào. Trúng
 * thì ô sáng lên, Chip vẫy tay, có "Chơi game này" và "Phóng lại"; không tự
 * chuyển trang. Người chơi thấy mọi ô trước khi nhắm: chọn bằng tay, không có
 * gì rút thăm hay thưởng.
 *
 * This file is all the page carries: one fixed button (no layout shift: it is
 * fixed and only appears after the page has started) and the tuck button. The
 * game itself (canvas, aim line, star, result) is `import()`ed on the first
 * touch, focus or key on the ship. The button records the finger meanwhile
 * (gesture.ts), so the very first pull already works.
 *
 * Never on a game page: it is mounted by the home page and /play only.
 *
 * Trượt ra khi chạm (chủ dự án 21/12/2026): the ship rests in the corner,
 * over nothing. A touch, a key or keyboard focus slides it out to its aiming
 * spot (SHIP_OUT, with room for a full pull) and it stays there while aiming;
 * a launch, a cancel (a tap while out, Esc, a touch elsewhere, blur) or
 * SHIP_REST_MS with nothing happening sends it back. This file only moves it
 * (`data-out` on the dock); the game (ship-play.tsx, loaded on that same first
 * touch) adds the timer and the touch elsewhere. Only the inner `.chip-ship-
 * arm` moves (a transform): the dock, and the canvas and note fixed inside
 * it, stay put. Reduced motion: it moves without sliding (globals.css).
 *
 * A bar or note that reaches the ship's corner (`data-corner-busy`: the daily
 * reminder on a phone, the language note, the consent prompt) lifts the ship
 * just above it; one that does not reach it (the daily reminder, centred on a
 * laptop) leaves it where it is. The ship is never hidden by them.
 */
/** On <html> while a bar or note in the corner lifts the ship (globals.css). */
const LIFT_ATTR = 'data-ship-lifted';

export function ChipShipCorner() {
    const { t } = useLanguage();
    const [shown, setShown] = useState(false);
    const [open, setOpen] = useState(true);
    const [Play, setPlay] = useState<ComponentType<ShipPlayProps> | null>(null);
    const button = useRef<HTMLButtonElement>(null);
    const dock = useRef<HTMLDivElement>(null);
    const gesture = useRef<ShipGesture>(newGesture());
    const loading = useRef(false);

    useEffect(() => {
        try {
            setOpen(localStorage.getItem(CHIP_SHIP_KEY) !== 'closed');
        } catch {
            /* private mode: open */
        }
        setShown(true);
    }, []);

    useEffect(() => {
        if (!shown) return;
        const html = document.documentElement;
        let frame = 0;
        const place = () => {
            frame = 0;
            let lift = 0;
            // The ship's right edge (its tuck tab sits on its left): a bar that starts past it leaves the ship alone.
            // Read from the dock itself, since it stands off the edge to leave room for the pull (about 136px on a phone).
            const reach = dock.current?.getBoundingClientRect().right ?? 140;
            document.querySelectorAll('[data-corner-busy]').forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0 || r.left > reach) return;
                lift = Math.max(lift, window.innerHeight - r.top);
            });
            if (lift > 0) {
                html.style.setProperty('--ship-lift', `${Math.ceil(lift) + 12}px`);
                html.setAttribute(LIFT_ATTR, '');
            } else {
                html.removeAttribute(LIFT_ATTR);
                html.style.removeProperty('--ship-lift');
            }
        };
        const soon = () => {
            if (!frame) frame = requestAnimationFrame(place);
        };
        place();
        const mo = new MutationObserver(soon);
        mo.observe(document.body, { childList: true, subtree: true });
        window.addEventListener('resize', soon);
        return () => {
            mo.disconnect();
            window.removeEventListener('resize', soon);
            if (frame) cancelAnimationFrame(frame);
            html.removeAttribute(LIFT_ATTR);
            html.style.removeProperty('--ship-lift');
        };
    }, [shown]);

    const load = () => {
        if (loading.current) return;
        loading.current = true;
        import('./ship-play')
            .then((m) => setPlay(() => m.ShipPlay))
            .catch(() => {
                loading.current = false;
                document.documentElement.removeAttribute(SHIP_BUSY_ATTR);
            });
    };
    /** The ship is busy from the first touch: the snow plow stops at once. */
    const claim = () => {
        document.documentElement.setAttribute(SHIP_BUSY_ATTR, 'on');
        window.dispatchEvent(new Event(SHIP_EVENT));
    };
    /** Out to aim, or back to the corner (ship-play.tsx wraps this with its rest timer). */
    gesture.current.base = (out: boolean) => {
        gesture.current.out = out;
        dock.current?.toggleAttribute('data-out', out);
    };
    const tell = () => gesture.current.listener?.();

    const onDown = (e: PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        const g = gesture.current;
        Object.assign(g, { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, up: false, cancelled: false, wasOut: g.out });
        claim();
        load();
        g.slide(true);
        tell();
    };
    const onMove = (e: PointerEvent<HTMLButtonElement>) => {
        const g = gesture.current;
        if (g.id !== e.pointerId || g.up) return;
        g.x = e.clientX;
        g.y = e.clientY;
        tell();
    };
    const onUp = (e: PointerEvent<HTMLButtonElement>) => {
        const g = gesture.current;
        if (g.id !== e.pointerId || g.up) return;
        g.x = e.clientX;
        g.y = e.clientY;
        g.up = true;
        g.cancelled = e.type === 'pointercancel';
        tell();
    };
    const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
        if (!SHIP_KEYS.includes(e.key)) return;
        if (e.key !== 'Escape') {
            e.preventDefault();
            claim();
            gesture.current.slide(true);
        } else gesture.current.slide(false);
        gesture.current.keys.push(e.key);
        load();
        tell();
    };

    const tuck = (next: boolean) => {
        if (!next) gesture.current.slide(false);
        setOpen(next);
        try {
            localStorage.setItem(CHIP_SHIP_KEY, next ? 'open' : 'closed');
        } catch {
            /* private mode: for this visit */
        }
    };

    if (!shown) return null;
    return (
        <div ref={dock} data-chip-ship="" className="chip-ship-dock">
            {open ? (
                <>
                    <div className="chip-ship-arm">
                        {/* The tuck button is a tab on the ship's left side, level with it, pointing to the edge it tucks the ship into (owner 20/12/2026: it was on the right). Nothing floats over the page above the ship. */}
                        <button
                            type="button"
                            data-testid="chip-ship-tuck"
                            onClick={() => tuck(false)}
                            aria-label={t('chipShip.fold')}
                            title={t('chipShip.fold')}
                            className="chip-ship-tuck"
                        >
                            <span aria-hidden>‹</span>
                        </button>
                        <button
                            ref={button}
                            type="button"
                            data-testid="chip-ship"
                            aria-label={t('chipShip.label')}
                            title={t('chipShip.label')}
                            onPointerDown={onDown}
                            onPointerMove={onMove}
                            onPointerUp={onUp}
                            onPointerCancel={onUp}
                            // The ship slides away from under the finger: the click a tap makes must not land on the tile left beneath it.
                            onTouchEnd={(e) => e.preventDefault()}
                            onKeyDown={onKey}
                            onFocus={() => {
                                load();
                                // Focus (Tab, Chip's menu "Phóng sao") brings the ship out to aim with the keys. A focus
                                // made by the game itself ("Phóng lại", Esc) sends it straight back (ship-play.tsx).
                                gesture.current.slide(true);
                            }}
                            onContextMenu={(e) => e.preventDefault()}
                            className="chip-ship-btn"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG, the approved Chip in the 9KShip */}
                            <img src="/brand/chip-fox/chip-in-ship.svg" alt="" width={42} height={48} draggable={false}  />
                        </button>
                    </div>
                </>
            ) : (
                <button
                    type="button"
                    data-testid="chip-ship-untuck"
                    onClick={() => tuck(true)}
                    aria-label={t('chipShip.unfold')}
                    title={t('chipShip.unfold')}
                    className="chip-ship-btn chip-ship-tucked"
                >
                    {/* eslint-disable-next-line @next/next/no-img-element -- the same small SVG */}
                    <img src="/brand/chip-fox/chip-in-ship.svg" alt="" width={26} height={30} draggable={false} />
                </button>
            )}
            {Play && open ? <Play gesture={gesture.current} button={button} /> : null}
        </div>
    );
}
