/* eslint-disable @next/next/no-img-element -- small SVG drawings, nothing for next/image to resize */
import { useId } from 'react';
import type { Cake, Flavor } from './cakes';
import { wishLines, wishWidth } from './wish';
import css from './bakery.module.css';

/** The widest a line may be on the front of the wall, in viewBox units, and the room one letter takes. */
const ROOM = 236;
const LETTER = 10.5;

/**
 * The chosen cake with its greeting piped round the wall: the shaped cake stands on a round
 * layer of the same flavour (cupcakes: on a ribbon). `alt` names the whole picture.
 */
export function WishCake({ cake, flavor, message, alt }: { cake: Cake; flavor: Flavor; message: string; alt: string }) {
    const id = useId().replace(/:/g, '');
    const lines = wishLines(message);
    // The wall of a round layer seen from a little above: both edges are the lower half of an ellipse.
    const arc = (y: number) => `M22 ${y}A138 34 0 0 0 298 ${y}`;
    const top = cake.cup ? 176 : 170;
    const height = cake.cup ? 66 : 88;
    return (
        <div role="img" aria-label={alt} data-testid="wish-cake" className={`${css.wish} ${css[flavor]} ${cake.cup ? css.cup : ''}`}>
            <svg viewBox="0 0 320 320" aria-hidden="true">
                <ellipse cx="160" cy={top + height + 6} rx="156" ry="42" fill="#cbd5e1" />
                <ellipse cx="160" cy={top + height} rx="156" ry="42" fill="#fff" />
                <path d={`${arc(top)}V${top + height}A138 34 0 0 1 22 ${top + height}Z`} fill={cake.cup ? '#2563eb' : 'var(--sponge)'} />
                {!cake.cup && <path d={arc(top + height - 14)} fill="none" stroke="var(--filling)" strokeWidth="7" />}
                <ellipse cx="160" cy={top} rx="138" ry="34" fill="var(--filling)" stroke="var(--edge)" strokeWidth="2" />
                {lines.map((line, i) => {
                    // The curve the letters sit on, lower for the second line.
                    const y = top + (lines.length === 1 ? height / 2 + 4 : 24 + i * 27) - (cake.cup ? 4 : 0);
                    const wide = wishWidth(line) * LETTER > ROOM;
                    return (
                        <g key={i}>
                            <path id={`${id}-${i}`} d={arc(y)} fill="none" />
                            <text fontSize="20" fontWeight="800" textAnchor="middle" fill={cake.cup ? '#fff' : 'var(--ink)'}>
                                <textPath href={`#${id}-${i}`} startOffset="50%" {...(wide ? { textLength: ROOM, lengthAdjust: 'spacingAndGlyphs' as const } : {})}>
                                    {line}
                                </textPath>
                            </text>
                        </g>
                    );
                })}
            </svg>
            {cake.cup && <div className={css.wishCream} />}
            <div className={css.wishTop}>
                {cake.art.map((src) => (
                    <img key={src} src={src} alt="" decoding="async" />
                ))}
            </div>
        </div>
    );
}
