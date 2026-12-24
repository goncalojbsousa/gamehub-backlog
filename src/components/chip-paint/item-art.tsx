'use client';

import { useEffect, useMemo, useState, type ImgHTMLAttributes } from 'react';
import { paintKey, paintSvg, type ItemPaint, type PaintBook } from '@/src/lib/chip-items/paint';

/** Pictures read once per visit; a second item or colour needs no request. A failed one may be tried again. */
const texts = new Map<string, string>();
const loading = new Map<string, Promise<string>>();
function read(src: string): Promise<string> {
    let p = loading.get(src);
    if (!p) {
        p = fetch(src)
            .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
            .then((text) => {
                texts.set(src, text);
                return text;
            });
        p.catch(() => loading.delete(src));
        loading.set(src, p);
    }
    return p;
}

/** Whose colours a file wears: "beanie-icon.svg" → beanie, "9kcar-night.svg" → 9kcar, Chip himself → his blue scarf, the station's rover bay → 9kcar. */
function itemOfFile(src: string): string {
    const name = src.slice(src.lastIndexOf('/') + 1).replace(/\.svg$/, '');
    if (name === 'chip-base') return 'scarf-blue';
    if (name === 'car-bay') return '9kcar';
    const vehicle = /^(9kship|9kcar|plow)(-|$)/.exec(name);
    return vehicle ? vehicle[1] : paintKey(name.replace(/-(icon|strap|back)$/, ''));
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
    /** A drawing with paint zones (docs/nghiep-vu/139 §5). */
    src: string;
    book: PaintBook;
};

/** A picture of one of Chip's items in the player's colours. Not painted: the plain file in a plain <img>. */
export function ItemArt({ src, book, alt = '', ...img }: Props) {
    const paint = book[itemOfFile(src)];
    return paint ? (
        <Painted src={src} paint={paint} alt={alt} {...img} />
    ) : (
        // eslint-disable-next-line @next/next/no-img-element -- small SVG, nothing to optimise
        <img src={src} alt={alt} {...img} />
    );
}

function Painted({ src, paint, alt, style, ...img }: Omit<Props, 'book'> & { paint: ItemPaint }) {
    const [, setLoaded] = useState(0);
    const [failed, setFailed] = useState(false);
    const text = texts.get(src);
    useEffect(() => {
        if (text !== undefined) return;
        let live = true;
        setFailed(false);
        read(src).then(
            () => live && setLoaded((n) => n + 1),
            () => live && setFailed(true)
        );
        return () => {
            live = false;
        };
    }, [src, text]);
    const painted = useMemo(() => (text === undefined ? null : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(paintSvg(text, paint))}`), [text, paint]);
    // Hidden for the moment it loads, so the original colours do not flash first; shown plain when it cannot be read.
    // eslint-disable-next-line @next/next/no-img-element -- small SVG, nothing to optimise
    return <img src={painted ?? src} alt={alt} style={painted || failed ? style : { ...style, visibility: 'hidden' }} data-painted={painted ? '' : undefined} {...img} />;
}
