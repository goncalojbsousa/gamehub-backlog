/** Chíp, the navigator robot, drawn inline (no image request). */
export function ChipAvatar({ size = 48, label }: { size?: number; label?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 48 48"
            role={label ? 'img' : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className="flex-none"
        >
            <line x1="24" y1="4" x2="24" y2="11" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="4" r="3" fill="#ef4444" />
            <rect x="6" y="11" width="36" height="28" rx="12" fill="#2563eb" />
            <rect x="11" y="16" width="26" height="17" rx="8" fill="#e0ecff" />
            <circle cx="18.5" cy="24.5" r="3" fill="#1e3a8a" />
            <circle cx="29.5" cy="24.5" r="3" fill="#1e3a8a" />
            <path d="M20 30 q4 3 8 0" stroke="#1e3a8a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <rect x="2" y="21" width="5" height="9" rx="2.5" fill="#1d4ed8" />
            <rect x="41" y="21" width="5" height="9" rx="2.5" fill="#1d4ed8" />
        </svg>
    );
}
