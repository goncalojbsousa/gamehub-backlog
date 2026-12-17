/**
 * S4 · X5 small mark for the top-left corner of a game card (PM wires it into
 * the card; doc 17 §9). No client JavaScript: the label comes in as a prop so a
 * server card can pass t('xp.badge.short') or the Vietnamese default.
 */
export function ExpertMark({ label = 'Tiến sĩ xác nhận' }: { label?: string }) {
    return (
        <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 shadow-sm dark:bg-black/70 dark:text-emerald-200">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {label}
        </span>
    );
}
