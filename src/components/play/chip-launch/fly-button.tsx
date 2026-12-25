'use client'

import { useCallback, useRef, useState, type ComponentType } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';
import { useLanguage } from '@/src/context/languageContext';

/**
 * "Chip bay tìm Game9K" (chủ dự án 20/12/2026): a small 🚀 button right after
 * every search box (navbar on every page, /search, /play, 404). It opens the
 * launch game in a dialog over the page, with games from the whole allowed
 * catalogue (no category).
 *
 * This file is only the button (the navbar loads it just after the page
 * starts, nav-chip-fly.tsx; elsewhere it is in the page): the
 * dialog, the card and the canvas game load on the first press (a plain
 * import(), not next/dynamic, so the loader stays out of the game page too).
 *
 * `hideWhilePlaying`: not on a game page (/play/<id>): while playing, only the game.
 * `labelClass`: when the words show next to the rocket; the icon alone keeps
 * aria-label and title.
 */
type Dialog = ComponentType<{ open: boolean; onClose: () => void }>;

const PLAYING = /^\/play\/(?!random(?:\/|$))[^/]+/;

export function ChipFlyButton({
    hideWhilePlaying = false,
    labelClass = 'hidden sm:inline',
    className = '',
}: {
    hideWhilePlaying?: boolean;
    labelClass?: string;
    className?: string;
}) {
    const { t } = useLanguage();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [Dialog, setDialog] = useState<Dialog | null>(null);
    const button = useRef<HTMLButtonElement>(null);
    const close = useCallback(() => {
        setOpen(false);
        button.current?.focus();
    }, []);
    if (hideWhilePlaying && PLAYING.test(pathname ?? '')) return null;
    const label = t('nav.chipFly');
    return (
        <>
            <button
                ref={button}
                type="button"
                aria-label={label}
                title={label}
                aria-haspopup="dialog"
                aria-expanded={open}
                data-testid="chip-fly-button"
                onClick={() => {
                    setOpen(true);
                    if (!Dialog) void import('./fly-dialog').then((m) => setDialog(() => m.default));
                }}
                className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-border_detail bg-color_main px-3 text-sm font-semibold text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${className}`}
            >
                <span aria-hidden className="text-lg leading-none">🚀</span>
                <span className={labelClass}>{label}</span>
            </button>
            {Dialog ? <Dialog open={open} onClose={close} /> : null}
        </>
    );
}
