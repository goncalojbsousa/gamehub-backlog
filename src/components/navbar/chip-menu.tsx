'use client'

import Link from '@/src/components/locale-link';
import { usePathname } from '@/src/lib/i18n/locale-router';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { CHAT_HIDDEN, CHAT_OPEN_EVENT } from '@/src/components/chat/chat-launcher';
import { CHIP_ACTIONS, CHIP_LINKS, CHIP_PAGES, SHIP_PAGES, chipPageOf } from '@/src/lib/chip/menu';

/**
 * The entries of the Chip menu (docs/nghiep-vu/61-menu-cua-chip.md), loaded
 * on the first open (or when the browser is idle), never in a page's first load.
 *
 * - `menu`: the dropdown under "Chip" on a computer. role="menu": ↑ ↓ Home End
 *   move, Esc closes and gives focus back to "Chip", Tab closes.
 * - `group`: the open group inside the menu button's panel (phones, and the
 *   entries that do not fit beside the logo): plain links and buttons, 48px.
 *
 * The two features are the ones already on the page, not new pages:
 * "Hỏi Chip" opens the finder chat (chat-launcher.tsx); where the chat is
 * hidden (/search has the finder itself, /studio, /admin…) it goes to /search.
 * "Phóng sao" points at the 9KShip in the corner of / and /play (unfolds it if
 * folded, then focuses it so the arrow keys aim); elsewhere it opens /play,
 * where the ship sits.
 */
export default function ChipMenu({
    variant,
    id,
    focus,
    onDone,
}: {
    variant: 'menu' | 'group';
    id: string;
    /** Menu only: the entry to focus on opening (Enter, Space, ↓: first; ↑: last). */
    focus?: 'first' | 'last';
    /** An entry was chosen (`back` false) or Esc was pressed (`back` true: focus returns to the trigger). */
    onDone: (back: boolean) => void;
}) {
    const { t } = useLanguage();
    const path = usePathname();
    const here = chipPageOf(path) ?? CHIP_LINKS.find((l) => path === l.href)?.href ?? null;
    const box = useRef<HTMLDivElement>(null);
    const menu = variant === 'menu';

    const entries = () => [...(box.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])];
    useEffect(() => {
        if (!menu || !focus) return;
        const all = entries();
        (focus === 'last' ? all[all.length - 1] : all[0])?.focus();
    }, [menu, focus]);

    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        if (!menu) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onDone(true);
            return;
        }
        if (e.key === 'Tab') {
            // After the browser has moved focus on, so it lands on the next control, not on <body>.
            setTimeout(() => onDone(false), 0);
            return;
        }
        const all = entries();
        const at = all.indexOf(document.activeElement as HTMLElement);
        const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        all[(next + all.length) % all.length]?.focus();
    };

    const chatHere = !CHAT_HIDDEN.some((re) => re.test(path));
    const shipHere = SHIP_PAGES.includes(path);
    // The ship is always there (no tuck since 21/12/2026): focus it, out to aim with the keys.
    // After the menu has closed and handed focus back.
    const pointAtShip = () =>
        requestAnimationFrame(() =>
            requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-testid=chip-ship]')?.focus({ focusVisible: true } as FocusOptions)),
        );

    const role = menu ? 'menuitem' : undefined;
    const tab = menu ? -1 : undefined;
    const item = `flex w-full items-center gap-3 rounded-lg px-3 text-start text-base transition duration-200 select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
        menu ? 'min-h-11 py-2' : 'min-h-12 py-3'
    }`;
    const idle = `${item} font-medium text-color_text hover:bg-color_hover`;
    const icon = (glyph: string) => (
        <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center text-sm">
            {glyph}
        </span>
    );

    const pages = [...CHIP_PAGES, ...CHIP_LINKS].map((p) => (
        <Link
            key={p.href}
            href={p.href}
            role={role}
            tabIndex={tab}
            data-chip-menu={p.href}
            aria-current={p.href === here ? 'page' : undefined}
            onClick={() => onDone(false)}
            className={p.href === here ? `${item} bg-color_reverse font-semibold text-color_main` : idle}
        >
            {icon(p.icon)}
            {t(p.label)}
        </Link>
    ));
    const actions = CHIP_ACTIONS.map((a) => {
        const body = (
            <>
                {icon(a.icon)}
                {t(a.label)}
            </>
        );
        const act = a.id === 'ask' ? (chatHere ? () => window.dispatchEvent(new Event(CHAT_OPEN_EVENT)) : null) : shipHere ? pointAtShip : null;
        const fallback = a.id === 'ask' ? '/search' : '/play';
        return act ? (
            <button
                key={a.id}
                type="button"
                role={role}
                tabIndex={tab}
                data-chip-menu={a.id}
                aria-haspopup={a.id === 'ask' ? 'dialog' : undefined}
                onClick={() => {
                    onDone(false);
                    act();
                }}
                className={idle}
            >
                {body}
            </button>
        ) : (
            <Link key={a.id} href={fallback} role={role} tabIndex={tab} data-chip-menu={a.id} onClick={() => onDone(false)} className={idle}>
                {body}
            </Link>
        );
    });

    if (menu) {
        return (
            <div
                ref={box}
                id={id}
                role="menu"
                aria-label={t('nav.chip.menu')}
                onKeyDown={onKey}
                className="absolute start-0 top-full z-50 mt-2 w-60 rounded-xl border border-border_detail bg-color_sec p-1.5 shadow-xl"
            >
                {pages}
                <div role="separator" className="mx-2 my-1 border-t border-border_detail" />
                {actions}
            </div>
        );
    }
    return (
        <div ref={box} id={id} role="group" aria-label={t('nav.chip.menu')} className="flex flex-col gap-1 border-s-2 border-color_accent/40 ps-3 sm:grid sm:grid-cols-2 sm:gap-2">
            {pages}
            {actions}
        </div>
    );
}
