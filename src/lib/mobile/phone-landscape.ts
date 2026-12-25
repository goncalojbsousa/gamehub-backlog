'use client';

import { useEffect, useState } from 'react';

/**
 * A phone turned sideways: touch screen, landscape, at most 500px tall.
 * The same query is the `phone-land:` variant in globals.css.
 */
export const PHONE_LANDSCAPE = '(orientation: landscape) and (pointer: coarse) and (max-height: 500px)';

/**
 * True while the page is scrolled down on a sideways phone, so the site bar can
 * slide away and give the screen back; it comes back on any scroll up, near the
 * top, or when the phone is turned upright. Off everywhere else.
 */
export function useHideBarOnScroll(keepShown: boolean): boolean {
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
        const query = window.matchMedia(PHONE_LANDSCAPE);
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (!query.matches || y < 80) setHidden(false);
            else if (y > last + 4) setHidden(true);
            else if (y < last - 4) setHidden(false);
            last = y;
        };
        const onTurn = () => {
            if (!query.matches) setHidden(false);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        query.addEventListener('change', onTurn);
        return () => {
            window.removeEventListener('scroll', onScroll);
            query.removeEventListener('change', onTurn);
        };
    }, []);
    return hidden && !keepShown;
}
