/**
 * Kept apart from daily-card.tsx so the home page can show it in the prebuilt
 * HTML while the card's own code loads after the page (giảm nặng trang chủ).
 */

/**
 * The card's shape while today's challenge loads: same grid, same picture box
 * and about the same text height as the real card, so nothing below it jumps
 * when it arrives (/daily had a layout shift of 0.18 on phones, 18/12/2026).
 */
export function DailySkeleton({ compact }: { compact: boolean }) {
    const bar = 'rounded bg-zinc-200 dark:bg-zinc-700';
    return (
        <div aria-busy="true" className="animate-pulse overflow-hidden rounded-lg border border-border_detail bg-color_sec">
            <div className={compact ? 'grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 p-4 sm:grid-cols-[8rem_minmax(0,1fr)]' : 'grid gap-6 p-6 sm:grid-cols-[240px_1fr]'}>
                <div className={`shrink-0 rounded-md bg-zinc-200 dark:bg-zinc-800 ${compact ? 'h-20 w-28 sm:row-span-2 sm:h-24 sm:w-32' : 'aspect-[4/3] w-full'}`} />
                {compact ? (
                    <>
                        <div className="min-w-0 self-center sm:self-start">
                            <div className={`h-4 w-24 ${bar}`} />
                            <div className={`mt-2 h-5 w-3/4 ${bar}`} />
                        </div>
                        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                            <div className={`h-5 w-2/3 ${bar}`} />
                            <div className={`mt-3 h-2 w-full ${bar}`} />
                            <div className={`mt-4 h-9 w-28 ${bar}`} />
                        </div>
                    </>
                ) : (
                    <div className="min-w-0 flex-1">
                        <div className={`h-4 w-24 ${bar}`} />
                        <div className={`mt-2 h-7 w-3/4 ${bar}`} />
                        <div className={`mt-2 h-5 w-2/3 ${bar}`} />
                        <div className={`mt-3 h-2 w-full ${bar}`} />
                        <div className={`mt-4 h-9 w-28 ${bar}`} />
                    </div>
                )}
            </div>
        </div>
    );
}
