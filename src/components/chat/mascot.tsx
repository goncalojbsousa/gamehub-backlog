/**
 * Chíp, the finder's face: drawn here, so it costs no download and looks the
 * same everywhere. It breathes and blinks, and its mouth moves while a reply
 * is being written out (after the idea of the talking avatars in AITuber
 * OnAir and Mesh Avatar Studio). Still for reduced motion (globals.css).
 */
export function Mascot({ size = 48, talking = false, className = '' }: { size?: number; talking?: boolean; className?: string }) {
    return (
        <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className={`mascot shrink-0 ${className}`}>
            <g className="mascot-bob">
                {/* antenna */}
                <line x1="32" y1="9" x2="32" y2="15" stroke="#1e3a8a" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="32" cy="7" r="3.5" fill="#f43f5e" className="mascot-antenna" />
                {/* head */}
                <rect x="8" y="14" width="48" height="42" rx="16" fill="#2563eb" />
                <rect x="4" y="30" width="6" height="12" rx="3" fill="#1d4ed8" />
                <rect x="54" y="30" width="6" height="12" rx="3" fill="#1d4ed8" />
                {/* face plate */}
                <rect x="14" y="21" width="36" height="28" rx="11" fill="#eff6ff" />
                {/* eyes */}
                <g className="mascot-eyes">
                    <ellipse cx="25" cy="33" rx="3.4" ry="4.4" fill="#0f172a" />
                    <ellipse cx="39" cy="33" rx="3.4" ry="4.4" fill="#0f172a" />
                    <circle cx="26.2" cy="31.4" r="1.2" fill="#fff" />
                    <circle cx="40.2" cy="31.4" r="1.2" fill="#fff" />
                </g>
                {/* cheeks */}
                <ellipse cx="19.5" cy="40" rx="2.8" ry="1.6" fill="#fda4af" opacity="0.8" />
                <ellipse cx="44.5" cy="40" rx="2.8" ry="1.6" fill="#fda4af" opacity="0.8" />
                {/* mouth: a smile at rest, opening and closing while talking */}
                {talking ? (
                    <ellipse cx="32" cy="42" rx="3.6" ry="2.6" fill="#be123c" className="mascot-talk" />
                ) : (
                    <path d="M27.5 40.5 Q32 45 36.5 40.5" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />
                )}
            </g>
        </svg>
    );
}
