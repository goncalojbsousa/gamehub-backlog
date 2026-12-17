/**
 * Chíp, Game9K's own navigator: a little planet with a face. The same ideas as
 * the logo (brief A "Ngôi sao chạm", docs/video/09): the world (a round blue
 * planet body), one touch (an orbit ring, which is also the ripple of a tap,
 * with two small dots on it for "together") and starlight (a gold four-point
 * star on the antenna and a star glint in each eye). Night-blue visor, gold
 * ring, coral cheeks: brand colours only, no gradients, clear at 24 px.
 *
 * Drawn here, so it costs no download and looks the same everywhere. It
 * breathes and blinks, the star twinkles, and the mouth moves while a reply is
 * written out. Still for reduced motion (globals.css).
 */
const BLUE = '#2563EB';
const BLUE_DARK = '#1D4ED8';
const NIGHT = '#1E1B4B';
const GOLD = '#FBBF24';
const CORAL = '#FB7185';
const CREAM = '#FFF7D6';

/** A four-point star centred on (x, y), r from centre to tip. */
function star(x: number, y: number, r: number): string {
    const k = r * 0.28;
    return `M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z`;
}

export function Mascot({ size = 48, talking = false, className = '', label }: { size?: number; talking?: boolean; className?: string; label?: string }) {
    return (
        <svg
            viewBox="0 0 64 64"
            width={size}
            height={size}
            role={label ? 'img' : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={`mascot shrink-0 ${className}`}
        >
            <g className="mascot-bob">
                {/* orbit ring, back half (behind the body) */}
                <g transform="rotate(-10 32 47)">
                    <path d="M4 47 A28 7 0 0 1 60 47" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.9" />
                </g>
                {/* antenna with the brand star */}
                <path d="M32 18 Q31 12 34 9" stroke={BLUE_DARK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
                <path d={star(34.5, 7, 5.5)} fill={GOLD} stroke={NIGHT} strokeWidth="0.8" strokeLinejoin="round" className="mascot-antenna" />
                {/* planet body */}
                <circle cx="32" cy="38" r="21" fill={BLUE} />
                <path d="M12.6 46 A21 21 0 0 0 51.4 46 A26 16 0 0 1 12.6 46Z" fill={BLUE_DARK} />
                <ellipse cx="22" cy="24" rx="5.5" ry="3" transform="rotate(-32 22 24)" fill="#fff" opacity="0.28" />
                {/* visor */}
                <rect x="15" y="25" width="34" height="23" rx="11.5" fill={NIGHT} />
                {/* eyes with a star glint */}
                <g className="mascot-eyes">
                    <ellipse cx="25" cy="35.5" rx="3.8" ry="4.8" fill={CREAM} />
                    <ellipse cx="39" cy="35.5" rx="3.8" ry="4.8" fill={CREAM} />
                    <path d={star(26.2, 33.6, 1.9)} fill={GOLD} />
                    <path d={star(40.2, 33.6, 1.9)} fill={GOLD} />
                </g>
                {/* cheeks */}
                <ellipse cx="19.5" cy="42" rx="2.6" ry="1.5" fill={CORAL} opacity="0.9" />
                <ellipse cx="44.5" cy="42" rx="2.6" ry="1.5" fill={CORAL} opacity="0.9" />
                {/* mouth: a smile at rest, opening and closing while talking */}
                {talking ? (
                    <ellipse cx="32" cy="43" rx="3.2" ry="2.3" fill={CORAL} className="mascot-talk" />
                ) : (
                    <path d="M28.5 41.5 Q32 45 35.5 41.5" stroke={CREAM} strokeWidth="1.9" fill="none" strokeLinecap="round" />
                )}
                {/* orbit ring, front half, with two friends on it */}
                <g transform="rotate(-10 32 47)">
                    <path d="M60 47 A28 7 0 0 1 4 47" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />
                    <circle cx="46" cy="53.1" r="2.6" fill={CORAL} stroke={NIGHT} strokeWidth="0.8" />
                    <circle cx="18" cy="53.1" r="2.6" fill={CREAM} stroke={NIGHT} strokeWidth="0.8" />
                </g>
            </g>
        </svg>
    );
}
