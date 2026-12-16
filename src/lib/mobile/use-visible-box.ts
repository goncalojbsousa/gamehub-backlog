'use client';

import { useEffect, useState } from 'react';

export interface VisibleBox {
    /** Top of the visible area, in layout-viewport pixels (iOS scrolls the page under the keyboard). */
    top: number;
    /** Height of what the player can actually see: the screen minus the on-screen keyboard. */
    height: number;
    /** True while a soft keyboard (or anything else) takes a real bite out of the screen. */
    keyboard: boolean;
}

/** A keyboard takes far more than this; browser toolbars sliding in and out take less. */
export const KEYBOARD_MIN_PX = 120;

export function readVisibleBox(vv: { offsetTop: number; height: number } | null, innerHeight: number): VisibleBox {
    if (!vv) return { top: 0, height: innerHeight, keyboard: false };
    return { top: Math.max(0, vv.offsetTop), height: vv.height, keyboard: innerHeight - vv.height > KEYBOARD_MIN_PX };
}

/**
 * The part of the screen the player can see, following the soft keyboard.
 *
 * A `position: fixed` panel is laid out against the layout viewport, which on
 * iPhone (and Android without `interactive-widget=resizes-content`) does not
 * shrink when the keyboard opens: the browser scrolls the page instead, and the
 * panel's header and messages slide off the top. Sizing the panel from this box
 * keeps all of it on screen above the keyboard. Only active while `on`.
 */
export function useVisibleBox(on: boolean): VisibleBox | null {
    const [box, setBox] = useState<VisibleBox | null>(null);
    useEffect(() => {
        if (!on) {
            setBox(null);
            return;
        }
        const vv = window.visualViewport;
        let frame = 0;
        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => setBox(readVisibleBox(vv ?? null, window.innerHeight)));
        };
        update();
        vv?.addEventListener('resize', update);
        vv?.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        return () => {
            cancelAnimationFrame(frame);
            vv?.removeEventListener('resize', update);
            vv?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [on]);
    return box;
}

/** Phones: the breakpoint under which the chat is a full-width sheet (Tailwind `sm`). */
export function usePhoneLayout(): boolean {
    const [phone, setPhone] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 639px)');
        const update = () => setPhone(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);
    return phone;
}

/** Stop the page behind a full-screen layer from scrolling (and iOS from dragging it) while `on`. */
export function useScrollLock(on: boolean): void {
    useEffect(() => {
        if (!on) return;
        const root = document.documentElement;
        const before = root.style.overflow;
        root.style.overflow = 'hidden';
        return () => {
            root.style.overflow = before;
        };
    }, [on]);
}
