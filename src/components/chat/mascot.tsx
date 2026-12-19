/**
 * Chíp (brand name ChipFox), Game9K's mascot: a little orange fox with a Chíp-blue scarf and the
 * brand's gold star pin (docs/nghiep-vu/41, approved by the project owner 19/12/2026, option A:
 * the robot planet is retired). The same shapes as the approved sketch drawn by
 * tools/brand/chip-fox/make.cjs, head and scarf only so it reads at 28 px. The eyes keep the old
 * robot's gold star glint.
 *
 * Drawn here, so it costs no download and looks the same everywhere. It breathes and blinks, the
 * star pin twinkles, and the mouth moves while a reply is written out. Still for reduced motion
 * (globals.css).
 *
 * `mood` (Hỏi Chíp, doc 39) changes only the eyes and the mouth: vui (happy), nghi (thinking),
 * ngac-nhien (surprised), ngu (sleepy, for "take a break"). While Chíp reads aloud, `mouthOpen`
 * follows the speech (word boundaries).
 */
import type { Mood } from '@/src/lib/chip/talk';

const FUR = '#F97316';
const CREAM = '#FFF7ED';
const BROWN = '#7C2D12';
const BLUE = '#2563EB';
const GOLD = '#FBBF24';
const CORAL = '#FB7185';
const NIGHT = '#1E1B4B';
const SW = 4;

/** A four-point star centred on (x, y), r from centre to tip. */
function star(x: number, y: number, r: number): string {
    const k = r * 0.28;
    return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
}

const EAR_L = {
    outer: 'M50 70Q46 40 42 10Q67.3 27.6 88 42Z',
    inner: 'M54.5 60.8Q52.8 45.1 51 29.3Q63.2 37.4 75.4 45.4Z',
    tip: 'M44.9 31.6Q43.4 20.8 42 10Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z',
};
const EAR_R = {
    outer: 'M150 70Q154 40 158 10Q132.7 27.6 112 42Z',
    inner: 'M145.5 60.8Q147.3 45.1 149 29.3Q136.8 37.4 124.6 45.4Z',
    tip: 'M155.1 31.6Q156.6 20.8 158 10Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z',
};
const SKULL = 'M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z';
const MASK = 'M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z';
const SCARF = 'M58 120Q100 140 142 120L144 133Q100 154 56 133Z';

const EYE_L = 78;
const EYE_R = 122;
const EYE_Y = 82;

function Ear({ d }: { d: typeof EAR_L }) {
    return (
        <g>
            <path d={d.outer} fill={FUR} stroke={NIGHT} strokeWidth={SW} strokeLinejoin="round" />
            <path d={d.inner} fill={CREAM} />
            <path d={d.tip} fill={BROWN} stroke={NIGHT} strokeWidth={SW} strokeLinejoin="round" />
        </g>
    );
}

function Eyes({ mood }: { mood?: Mood }) {
    if (mood === 'ngu') {
        return (
            <g>
                {[EYE_L, EYE_R].map((x) => (
                    <path key={x} d={`M${x - 9} ${EYE_Y}Q${x} ${EYE_Y + 8} ${x + 9} ${EYE_Y}`} stroke={NIGHT} strokeWidth="5" fill="none" strokeLinecap="round" />
                ))}
            </g>
        );
    }
    if (mood === 'vui') {
        return (
            <g>
                {[EYE_L, EYE_R].map((x) => (
                    <path key={x} d={`M${x - 9} ${EYE_Y + 4}Q${x} ${EYE_Y - 9} ${x + 9} ${EYE_Y + 4}`} stroke={NIGHT} strokeWidth="5.5" fill="none" strokeLinecap="round" />
                ))}
            </g>
        );
    }
    const big = mood === 'ngac-nhien';
    const up = mood === 'nghi';
    const rx = big ? 10.5 : 9;
    const ry = big ? 13 : 11.5;
    return (
        <g className="mascot-eyes">
            {[EYE_L, EYE_R].map((x) => (
                <g key={x}>
                    <ellipse cx={x} cy={EYE_Y} rx={rx} ry={ry} fill={NIGHT} />
                    <path d={star(x + (up ? 3.2 : 2.4), EYE_Y - (up ? 5.5 : 4), 4.4)} fill={GOLD} />
                    <circle cx={x - 3.5} cy={EYE_Y + 5} r="1.9" fill="#fff" />
                </g>
            ))}
        </g>
    );
}

function Mouth({ mood, talking, mouthOpen }: { mood?: Mood; talking: boolean; mouthOpen?: boolean }) {
    if (mouthOpen !== undefined) return <ellipse cx="100" cy="110" rx="5.5" ry={mouthOpen ? 5.5 : 1.8} fill={CORAL} stroke={NIGHT} strokeWidth="2.4" />;
    if (talking) return <ellipse cx="100" cy="110" rx="5.5" ry="5" fill={CORAL} stroke={NIGHT} strokeWidth="2.4" className="mascot-talk" />;
    if (mood === 'vui') return <path d="M91 107Q100 120 109 107Z" fill={CORAL} stroke={NIGHT} strokeWidth="2.6" strokeLinejoin="round" />;
    if (mood === 'ngac-nhien') return <ellipse cx="100" cy="111" rx="4.5" ry="5.5" fill={CORAL} stroke={NIGHT} strokeWidth="2.6" />;
    if (mood === 'nghi') return <path d="M94 109Q100 106 106 109" stroke={NIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />;
    if (mood === 'ngu') return <path d="M96 108Q100 111 104 108" stroke={NIGHT} strokeWidth="2.8" fill="none" strokeLinecap="round" />;
    return (
        <path d="M91 105Q95.5 111 100 105Q104.5 111 109 105" stroke={NIGHT} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    );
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
            viewBox="26 4 148 148"
            width={size}
            height={size}
            role={label ? 'img' : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            data-mood={mood}
            className={`mascot shrink-0 ${className}`}
        >
            <g className="mascot-bob">
                <path d={SCARF} fill={BLUE} stroke={NIGHT} strokeWidth={SW} strokeLinejoin="round" />
                <Ear d={EAR_L} />
                <Ear d={EAR_R} />
                <path d={SKULL} fill={FUR} />
                <path d={MASK} fill={CREAM} />
                <path d={SKULL} fill="none" stroke={NIGHT} strokeWidth={SW} strokeLinejoin="round" />
                {/* cream brow spots */}
                <ellipse cx="80" cy="62" rx="6" ry="3.6" fill={CREAM} transform="rotate(-14 80 62)" />
                <ellipse cx="120" cy="62" rx="6" ry="3.6" fill={CREAM} transform="rotate(14 120 62)" />
                <Eyes mood={mood} />
                <ellipse cx="60" cy="100" rx="7.5" ry="4.5" fill={CORAL} opacity="0.85" />
                <ellipse cx="140" cy="100" rx="7.5" ry="4.5" fill={CORAL} opacity="0.85" />
                <path d="M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z" fill={NIGHT} />
                <Mouth mood={mood} talking={talking} mouthOpen={mouthOpen} />
                {/* the brand's gold star pin on the scarf: twinkles like the robot's antenna star did */}
                <path d={star(80, 136, 8)} fill={GOLD} stroke={NIGHT} strokeWidth="2" strokeLinejoin="round" className="mascot-antenna" />
            </g>
        </svg>
    );
}
