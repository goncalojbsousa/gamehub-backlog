/**
 * The pieces of a ranking row in the Game9K "arena" look (owner 21/12/2026): a square rank box,
 * a square letter badge instead of a photo (the boards never send pictures of players), the
 * name, and a yellow score tag. Tailwind only, no CSS file, so the play page's board
 * (board-panel.tsx) can use the same row without loading the /leaderboard styles.
 */

// Six bright badge colours, all with dark letters (contrast ≥ 7:1 against #120726).
const BADGE = ['#ffd21f', '#ff7ac2', '#7ce7ff', '#a7f36b', '#ffb067', '#c9a8ff'];

/** The same colour for the same name or tag, on every visit. */
function hue(key: string): string {
    let h = 0;
    for (const c of key) h = (h * 31 + c.codePointAt(0)!) >>> 0;
    return BADGE[h % BADGE.length];
}

/** First letter of a name ("Bé Na" → "B"), or the first two of a tag ("ab12" → "AB"). */
export function initials(name: string | null, tag: string | null): string {
    if (name) return (Array.from(name.trim())[0] ?? '?').toLocaleUpperCase();
    return (tag ?? '?').slice(0, 2).toUpperCase();
}

const CUT = '[clip-path:polygon(6px_0,100%_0,100%_calc(100%-6px),calc(100%-6px)_100%,0_100%,0_6px)]';
const SLANT = '[clip-path:polygon(7px_0,100%_0,calc(100%-7px)_100%,0_100%)]';

/** A square letter badge with a thick dark frame. Decorative: the name is read next to it. */
export function Monogram({ name, tag, size = 'md', ring }: { name: string | null; tag: string | null; size?: 'sm' | 'md' | 'lg' | 'xl'; ring?: string }) {
    const box = { sm: 'h-7 w-7 text-xs', md: 'h-9 w-9 text-sm', lg: 'h-14 w-14 text-xl sm:h-16 sm:w-16 sm:text-2xl', xl: 'h-[4.5rem] w-[4.5rem] text-3xl sm:h-20 sm:w-20' }[size];
    return (
        <span aria-hidden="true" className={`relative inline-flex shrink-0 items-center justify-center rounded-md border-[3px] font-black text-[#120726] ${box}`} style={{ backgroundColor: hue(name ?? tag ?? ''), borderColor: ring ?? '#120726' }}>
            {initials(name, tag)}
        </span>
    );
}

/** The square box with the place in it. First place is yellow, the rest dark. */
export function RankBox({ rank, me = false, className = '' }: { rank: number; me?: boolean; className?: string }) {
    const tone = me ? 'bg-sky-400 text-[#120726]' : rank === 1 ? 'bg-[#ffd21f] text-[#120726]' : rank <= 3 ? 'bg-[#d4157f] text-white' : 'bg-white/10 text-white';
    return <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center text-base font-black tabular-nums ${CUT} ${tone} ${className}`}>{rank}</span>;
}

/** The yellow score tag at the end of a row. */
export function ScoreTag({ children, big = false, className = '' }: { children: React.ReactNode; big?: boolean; className?: string }) {
    return (
        <span aria-hidden="true" className={`inline-flex shrink-0 items-center whitespace-nowrap bg-[#ffd21f] font-black tabular-nums text-[#120726] ${SLANT} ${big ? 'min-h-8 px-3 text-base' : 'min-h-7 px-2.5 text-sm'} ${className}`}>
            {children}
        </span>
    );
}

/** The dark bar of one row; `me` turns it Chip blue, first place gets a gold edge. */
export const barClass = (rank: number, me = false, dense = false) =>
    `flex ${dense ? 'min-h-9' : 'min-h-11'} items-center gap-2 pl-1.5 pr-1 text-white ${CUT} ${
        me ? 'bg-gradient-to-r from-sky-600 to-blue-800 ring-2 ring-inset ring-sky-300' : rank === 1 ? 'bg-gradient-to-r from-[#4a1aa8] to-[#24104f] shadow-[inset_3px_0_0_#ffd21f]' : 'bg-[#24104f]'
    }`;

/** A small crown for first place, with an optional glint (the caller's class). */
export function Crown({ className = '', glint }: { className?: string; glint?: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 48 32" className={className}>
            <path d="M4 26 L2 7 L15 16 L24 2 L33 16 L46 7 L44 26 Z" fill="#ffd21f" stroke="#120726" strokeWidth="3" strokeLinejoin="round" />
            <rect x="4" y="24" width="40" height="6" rx="1.5" fill="#ffb21f" stroke="#120726" strokeWidth="3" />
            <circle cx="24" cy="15" r="3" fill="#ff7ac2" stroke="#120726" strokeWidth="2" />
            {glint ? (
                <path className={glint} d="M40 0 Q41 3 44 4 Q41 5 40 8 Q39 5 36 4 Q39 3 40 0 Z" fill="#fff" />
            ) : null}
        </svg>
    );
}
