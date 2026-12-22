'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

/** The same colour for the same game on every shelf (FNV-1a of its name). Dark enough for white text. */
function tileColours(title: string): string {
    let h = 0x811c9dc5;
    for (let i = 0; i < title.length; i++) h = Math.imul(h ^ title.charCodeAt(i), 0x01000193) >>> 0;
    const hue = h % 360;
    return `linear-gradient(135deg, hsl(${hue} 52% 34%), hsl(${(hue + 40) % 360} 58% 20%))`;
}

/** How long a cover may sit on the screen, done but empty, before its name takes over. */
const SILENT_MS = 2500;

/**
 * WebKit can give up on a picture without an "error" event (seen on the home page, CI 22/12/2026): the
 * <img> then says it is complete and has no size. Only while it is on the screen: a lazy picture that has
 * not started yet looks the same there. One still loading is not complete, so a slow network never counts.
 */
function watchSilentFailure(el: HTMLImageElement, fail: () => void): (() => void) | undefined {
    if (typeof IntersectionObserver === 'undefined' || el.naturalWidth > 0) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
        if (el.naturalWidth > 0) observer.disconnect();
        else if (el.complete) fail();
        else timer = setTimeout(check, SILENT_MS);
    };
    const observer = new IntersectionObserver((entries) => {
        clearTimeout(timer);
        if (entries[entries.length - 1].isIntersecting) timer = setTimeout(check, SILENT_MS);
    });
    observer.observe(el);
    return () => {
        clearTimeout(timer);
        observer.disconnect();
    };
}

/**
 * A game's cover: an <img> that turns into a coloured tile with the game's name when the picture
 * is missing or does not load (owner 22/12/2026: never the browser's broken-picture icon). The tile
 * takes the picture's classes, so it fills the same box and nothing moves. A tile under 80px wide
 * shows the first letter only.
 *
 * A picture that fails before React starts was marked `data-broken` by the inline script in
 * app-shell.tsx, and globals.css hides it until this component takes over.
 */
export function GameCover({ src, title, className = '', nameClass = '', width, height, style, ...img }: Omit<ComponentPropsWithoutRef<'img'>, 'alt' | 'src' | 'title'> & { src: string; title: string; /** Classes for the name on the tile: hide it where the card already writes the name over its picture. */ nameClass?: string }) {
    const ref = useRef<HTMLImageElement>(null);
    const [failed, setFailed] = useState<string | null>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (el.hasAttribute('data-broken')) {
            setFailed(src);
            return;
        }
        return watchSilentFailure(el, () => setFailed(src));
    }, [src]);

    if (!src || failed === src) {
        return (
            <span
                aria-hidden="true"
                data-testid="cover-fallback"
                className={`@container flex items-center justify-center overflow-hidden ${className}`}
                style={{ ...style, backgroundImage: tileColours(title) }}
            >
                <span className={`contents ${nameClass}`}>
                    <span className="text-lg font-black uppercase text-white @min-[5rem]:hidden">{[...title][0]}</span>
                    <span className="hidden px-3 text-center font-extrabold leading-tight text-white text-balance break-words @min-[5rem]:line-clamp-3 @min-[5rem]:text-sm @min-[10rem]:text-lg @min-[24rem]:text-3xl">{title}</span>
                </span>
            </span>
        );
    }
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...img} ref={ref} src={src} alt="" width={width} height={height} style={style} className={className} onError={() => setFailed(src)} suppressHydrationWarning />
    );
}
