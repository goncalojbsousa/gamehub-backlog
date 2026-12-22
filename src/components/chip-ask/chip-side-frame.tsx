import type { ReactNode } from 'react';

/** The box of the Chip card, alone in the prebuilt page: the card's code loads into the same height. */
export function ChipSideFrame({ children = null }: { children?: ReactNode }) {
    return (
        <aside data-testid="chip-side" aria-label="Chip" className="flex h-[8.75rem] flex-col justify-between rounded-2xl border border-border_detail bg-color_sec p-3 shadow-sm">
            {children}
        </aside>
    );
}
