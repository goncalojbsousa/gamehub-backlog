'use client'

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/src/context/languageContext';
import { useScrollLock, useVisibleBox } from '@/src/lib/mobile/use-visible-box';
import { ChipLaunch } from './chip-launch';

/**
 * The "Chip bay tìm Game9K" dialog, loaded by fly-button.tsx on the first press.
 * A sheet from the bottom on phones (kept above the on-screen keyboard with
 * useVisibleBox), a centred box from `sm`. Esc and the ✕ close it, Tab stays
 * inside, the page behind does not scroll, focus goes back to the button.
 */
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, textarea';

export default function FlyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { t } = useLanguage();
    const panel = useRef<HTMLDivElement>(null);
    const box = useVisibleBox(open);
    useScrollLock(open);

    useEffect(() => {
        if (!open) return;
        const el = panel.current;
        (el?.querySelector<HTMLElement>('[data-autofocus]') ?? el)?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                // Ours alone: the navbar search lets go of focus on Escape, and the button we return to sits inside it.
                e.preventDefault();
                e.stopPropagation();
                onClose();
                return;
            }
            if (e.key !== 'Tab' || !el) return;
            const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;
    return createPortal(
        <div
            className="fixed inset-x-0 z-[120] flex items-end justify-center sm:items-center sm:p-6"
            style={{ top: box?.top ?? 0, height: box?.height ?? '100dvh' }}
            data-testid="chip-fly-dialog"
        >
            <div aria-hidden className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div
                ref={panel}
                role="dialog"
                aria-modal="true"
                aria-label={t('play.launch.title')}
                tabIndex={-1}
                className="relative max-h-full w-full overflow-y-auto overscroll-contain rounded-t-2xl border border-border_detail bg-color_sec p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-2xl focus:outline-none sm:max-w-2xl sm:rounded-2xl sm:p-5"
            >
                <ChipLaunch variant="dialog" onClose={onClose} />
            </div>
        </div>,
        document.body
    );
}
