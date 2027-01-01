'use client'

import Link from "@/src/components/locale-link";
import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { HomeIcon } from "@/src/components/svg/navigation/home-icon";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { PlayIcon } from "@/src/components/svg/navigation/play-icon";
import { useLanguage } from "@/src/context/languageContext";
import { NAV_ITEMS, type NavHref } from "@/src/lib/activeNav";
import { jamPath, jamsShown } from "@/src/lib/jams/rules";
import { pinnedEvent } from "@/src/lib/events/pinned";
import ThemeToggle from "@/src/components/theme-toggle";
import ChipMenu from "@/src/components/navbar/chip-menu";

/**
 * The panel of the menu button: every entry, the Chip group, the guest's age
 * and (phones) the theme switch. Loaded when the browser is idle or on the
 * first press, so it is not in any page's first load (the home page is at its
 * budget, skill game9k-fast-load).
 */

/** The entry of the page being viewed: filled with the accent colour, as in the bar. */
const ACTIVE = "bg-color_accent font-semibold text-white shadow-sm dark:text-background";

const ICONS: Record<NavHref, ReactNode> = {
    "/": <HomeIcon className="h-5 w-5 fill-current" />,
    "/play": <PlayIcon className="h-5 w-5 fill-current" />,
    "/events": "🎉",
    "/chip": "🦊",
    "/daily": "★",
    "/leaderboard": "🏆",
    "/friends": "👥",
    "/family": "🏠",
    "/gamification": <span className="text-xs font-bold">XP</span>,
    "/plus": "🪴",
    "/playground": "🕹",
    "/search": <SearchIcon className="h-5 w-5 fill-current" />,
};

export default function NavbarMenu({
    active,
    event,
    eventLive,
    guest,
    buttonBox,
    onClose,
    onAge,
}: {
    active: NavHref | null;
    event: { emoji: string } | null;
    eventLive: boolean;
    guest: boolean;
    /** The menu button's wrapper: a press there toggles the menu, it is not an outside press. */
    buttonBox: RefObject<HTMLDivElement | null>;
    onClose: (back?: boolean) => void;
    onAge: () => void;
}) {
    const { t } = useLanguage();
    const panel = useRef<HTMLDivElement>(null);
    // On one of Chip's pages his group is open already.
    const [chipOpen, setChipOpen] = useState(active === '/chip');
    // Docs 70, 73 · the game jams on now, right under "Sự kiện" (this panel only draws in the browser).
    const [pin] = useState(() => pinnedEvent(new Date()));
    const [jams] = useState(() => jamsShown(new Date()).filter((j) => jamPath(j) !== pin?.href));

    useEffect(() => {
        const outside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (!panel.current?.contains(target) && !buttonBox.current?.contains(target)) onClose();
        };
        // Escape closes the menu and gives focus back to its button, as in any native menu.
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose(true);
        };
        document.addEventListener('mousedown', outside);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', outside);
            document.removeEventListener('keydown', onKey);
        };
    }, [buttonBox, onClose]);

    const row = 'flex min-h-12 items-center rounded-lg px-4 py-3 transition duration-200 select-none';
    const icon = (href: NavHref) => (
        // The events entry already wears the season's emoji in its label: no second icon.
        <span aria-hidden="true" className="me-3 flex h-5 w-5 shrink-0 items-center justify-center text-sm">
            {href === '/events' && event ? event.emoji : ICONS[href]}
        </span>
    );

    return (
        <div className="absolute top-full left-0 right-0 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-color_sec shadow-xl border-b border-border_detail z-50" ref={panel} id="navbar-menu">
            <div className="container mx-auto px-4 py-4">
                <div className="flex flex-col gap-1 sm:grid sm:grid-cols-2 sm:gap-2">
                    {/* The event on now, first and in words (owner 22/12/2026): no countdown, no red dot. */}
                    {pin ? (
                        <Link href={pin.href} onClick={() => onClose()} data-testid="menu-pin" className={`${row} border border-border_detail bg-color_main font-semibold text-color_text hover:bg-color_hover sm:col-span-2`}>
                            <span aria-hidden="true" className="me-3 flex h-5 w-5 shrink-0 items-center justify-center text-lg">{pin.emoji}</span>
                            <span className="min-w-0">
                                {t(pin.name)}
                                <span className="font-normal text-color_text_sec"> · {t(pin.status)}</span>
                            </span>
                        </Link>
                    ) : null}
                    {NAV_ITEMS.map((item) =>
                        item.href === '/chip' ? (
                            // Chip: a group that opens in place (his pages and two features), full width.
                            <div key={item.href} className="flex flex-col gap-1 sm:col-span-2 sm:gap-2">
                                <button
                                    type="button"
                                    data-testid="menu-chip-group"
                                    aria-expanded={chipOpen}
                                    aria-controls="chip-menu-group"
                                    aria-current={active === '/chip' ? 'page' : undefined}
                                    onClick={() => setChipOpen((open) => !open)}
                                    className={`${row} w-full text-start ${active === '/chip' ? ACTIVE : 'font-medium text-color_text hover:bg-color_hover'}`}
                                >
                                    {icon(item.href)}
                                    <span className="flex-1">{t(item.label)}</span>
                                    <span aria-hidden="true" className={`text-xs transition-transform duration-200 motion-reduce:transition-none ${chipOpen ? 'rotate-180' : ''}`}>▾</span>
                                </button>
                                {chipOpen ? <ChipMenu variant="group" id="chip-menu-group" onDone={() => onClose()} /> : null}
                            </div>
                        ) : (
                            <Fragment key={item.href}>
                            <Link
                                href={item.href}
                                onClick={() => onClose()}
                                aria-current={item.href === active ? 'page' : undefined}
                                className={`${row} ${item.href === active ? ACTIVE : 'font-medium text-color_text hover:bg-color_hover'}`}
                            >
                                {icon(item.href)}
                                {item.href === '/events' && event ? (
                                    <span className="inline-flex items-center gap-1.5">
                                        {t(item.label)}
                                        {eventLive ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-400" /> : null}
                                    </span>
                                ) : (
                                    t(item.label)
                                )}
                            </Link>
                            {item.href === '/events'
                                ? jams.map((jam) => (
                                      <Link key={jam.slug} href={jamPath(jam)} onClick={() => onClose()} data-testid="menu-jam" className={`${row} font-medium text-color_text hover:bg-color_hover`}>
                                          <span aria-hidden="true" className="me-3 flex h-5 w-5 shrink-0 items-center justify-center text-sm">{jam.emoji}</span>
                                          {t(jam.copy.name)}
                                      </Link>
                                  ))
                                : null}
                            </Fragment>
                        ),
                    )}
                </div>
                {guest ? (
                    <div className="mt-2 border-t border-border_detail pt-2">
                        <button
                            type="button"
                            data-testid="menu-guest-age"
                            onClick={onAge}
                            className="flex min-h-12 w-full items-center rounded-lg px-4 py-3 text-start font-medium text-color_text transition duration-200 hover:bg-color_hover select-none"
                        >
                            <span aria-hidden="true" className="me-3 flex h-5 w-5 shrink-0 items-center justify-center text-sm">🎂</span>
                            {t('guestAge.menu')}
                        </button>
                    </div>
                ) : null}
                {/* Phones only: the bar keeps its width for 44px buttons, so the theme switch lives here. */}
                <div className="mt-2 border-t border-border_detail pt-2 sm:hidden">
                    <ThemeToggle withLabel onDone={() => onClose()} />
                </div>
            </div>
        </div>
    );
}
