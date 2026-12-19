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
 *
 * `mood` (Hỏi Chíp, doc 39) changes only the eyes and the mouth: vui (happy),
 * nghi (thinking), ngac-nhien (surprised), ngu (sleepy, for "take a break").
 * While Chíp reads aloud, `mouthOpen` follows the speech (word boundaries).
 * The idea of a mood tag turning into a face comes from the CoworkingPartner
 * review (docs/research/danh-gia-coworking-partner.md); no code was taken.
 */
import type { Mood } from '@/src/lib/chip/talk';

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

const EYE_L = 25;
const EYE_R = 39;

function Eyes({ mood }: { mood?: Mood }) {
    if (mood === 'ngu') {
        return (
            <g>
                <path d={`M${EYE_L - 3.8} 35.5 Q${EYE_L} 38.8 ${EYE_L + 3.8} 35.5`} stroke={CREAM} strokeWidth="2" fill="none" strokeLinecap="round" />
                <path d={`M${EYE_R - 3.8} 35.5 Q${EYE_R} 38.8 ${EYE_R + 3.8} 35.5`} stroke={CREAM} strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
        );
    }
    const big = mood === 'ngac-nhien';
    const rx = big ? 4.4 : 3.8;
    const ry = big ? 5.6 : mood === 'nghi' ? 4.2 : 4.8;
    // Thinking: the glints look up and to the side.
    const dx = mood === 'nghi' ? 1.8 : 1.2;
    const dy = mood === 'nghi' ? -2.6 : -1.9;
    return (
        <g className="mascot-eyes">
            <ellipse cx={EYE_L} cy="35.5" rx={rx} ry={ry} fill={CREAM} />
            <ellipse cx={EYE_R} cy="35.5" rx={rx} ry={ry} fill={CREAM} />
            <path d={star(EYE_L + dx, 35.5 + dy, 1.9)} fill={GOLD} />
            <path d={star(EYE_R + dx, 35.5 + dy, 1.9)} fill={GOLD} />
        </g>
    );
}

function Mouth({ mood, talking, mouthOpen }: { mood?: Mood; talking: boolean; mouthOpen?: boolean }) {
    if (mouthOpen !== undefined) return <ellipse cx="32" cy="43" rx="3.2" ry={mouthOpen ? 2.6 : 0.9} fill={CORAL} />;
    if (talking) return <ellipse cx="32" cy="43" rx="3.2" ry="2.3" fill={CORAL} className="mascot-talk" />;
    if (mood === 'ngac-nhien') return <ellipse cx="32" cy="43.2" rx="1.9" ry="2.3" fill={CORAL} />;
    if (mood === 'nghi') return <path d="M29.5 43.2 Q32 42.2 34.5 43.2" stroke={CREAM} strokeWidth="1.9" fill="none" strokeLinecap="round" />;
    if (mood === 'vui') return <path d="M27.8 41.2 Q32 46.6 36.2 41.2Z" fill={CORAL} stroke={CREAM} strokeWidth="1.2" strokeLinejoin="round" />;
    if (mood === 'ngu') return <path d="M30 42.5 Q32 44 34 42.5" stroke={CREAM} strokeWidth="1.7" fill="none" strokeLinecap="round" />;
    return <path d="M28.5 41.5 Q32 45 35.5 41.5" stroke={CREAM} strokeWidth="1.9" fill="none" strokeLinecap="round" />;
}

export function Mascot({
    size = 48,
    talking = false,
    className = '',
    label,
    mood,
    mouthOpen,
}: {
    size?: number;
    talking?: boolean;
    className?: string;
    label?: string;
    mood?: Mood;
    mouthOpen?: boolean;
}) {
    return (
        <svg
            viewBox="0 0 64 64"
            width={size}
            height={size}
            role={label ? 'img' : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            data-mood={mood}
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
                <Eyes mood={mood} />
                {/* cheeks */}
                <ellipse cx="19.5" cy="42" rx="2.6" ry="1.5" fill={CORAL} opacity="0.9" />
                <ellipse cx="44.5" cy="42" rx="2.6" ry="1.5" fill={CORAL} opacity="0.9" />
                {/* mouth: a smile at rest, opening and closing while talking */}
                <Mouth mood={mood} talking={talking} mouthOpen={mouthOpen} />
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
