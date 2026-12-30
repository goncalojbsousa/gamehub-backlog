import type { Tier } from '@/src/lib/achievements/standard';

const STAR = 'M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z';
const CROWN = 'M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10H4.8z';

export function Crown({ className = 'h-3 w-3' }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 fill-current ${className}`}>
            <path d={CROWN} />
        </svg>
    );
}

/** Gold once earned; grey with a dot (or the crown it will be) before. Said in words beside it, so it is hidden from readers. */
export function Medal({ tier, earned, big = false }: { tier: Tier; earned: boolean; big?: boolean }) {
    const look = !earned
        ? 'border-border_detail bg-color_sec text-color_text_sec'
        : tier === 'master'
          ? 'border-amber-700 bg-amber-700 text-white'
          : 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300';
    return (
        <span aria-hidden className={`grid shrink-0 place-items-center rounded-full border-[1.5px] ${big ? 'h-11 w-11' : 'h-7 w-7'} ${look}`}>
            <svg viewBox="0 0 24 24" className={`fill-current ${big ? 'h-6 w-6' : 'h-4 w-4'}`}>
                {tier === 'master' ? <path d={CROWN} /> : earned ? <path d={STAR} /> : <circle cx="12" cy="12" r="5" />}
            </svg>
        </span>
    );
}

/** The set is complete. */
export function MasterTag({ text }: { text: string }) {
    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-700 px-2 py-0.5 text-xs font-bold text-white">
            <Crown />
            {text}
        </span>
    );
}
