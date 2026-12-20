'use client'

import Link from "@/src/components/locale-link";
import { usePathname } from "@/src/lib/i18n/locale-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/src/components/svg/logo";
import { MenuOpen } from "@/src/components/svg/menu/menu-open";
import { MenuClose } from "@/src/components/svg/menu/menu-close";
import { HomeIcon } from "@/src/components/svg/navigation/home-icon";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { PlayIcon } from "@/src/components/svg/navigation/play-icon";
import { useLanguage } from "@/src/context/languageContext";
import { NAV_ITEMS, activeNav, type NavHref } from "@/src/lib/activeNav";
import { useSeason } from "@/src/components/season/use-season";
import { eventPhase } from "@/src/lib/events/seasonal";
import ThemeToggle from "@/src/components/theme-toggle";
import dynamic from "next/dynamic";
import { useOptionalPlayer } from "@/src/context/playerContext";

/** D3b: the guest age sheet loads only when "Tuổi của bạn" is tapped. */
const GuestAgeAsk = dynamic(() => import("@/src/components/age/guest-age-ask"), { ssr: false });

/** Entries that fit beside the logo from `md`, `xl` and `2xl` up. The rest are in the menu button, so the search field keeps its width. */
const SHOWN_MD = 3;
const SHOWN_XL = 4;
const SHOWN_2XL = 5;

/** The entry of the page being viewed: filled with the accent colour, so it reads at a glance in both themes. */
const ACTIVE = "bg-color_accent font-semibold text-white shadow-sm dark:text-background";

const ICONS: Record<NavHref, ReactNode> = {
    "/": <HomeIcon className="h-5 w-5 fill-current" />,
    "/play": <PlayIcon className="h-5 w-5 fill-current" />,
    "/events": "🎉",
    "/daily": "★",
    "/leaderboard": "🏆",
    "/friends": "👥",
    "/family": "🏠",
    "/gamification": <span className="text-xs font-bold">XP</span>,
    "/playground": "🕹",
    "/search": <SearchIcon className="h-5 w-5 fill-current" />,
};

export const NavbarLinks = () => {
    const { t } = useLanguage();
    const active = activeNav(usePathname());
    /** From `md` up the current entry can be inside the menu button: the button takes the colour then. */
    const position = NAV_ITEMS.findIndex((item) => item.href === active);
    const inMenu = position < SHOWN_MD ? 'no' : position < SHOWN_XL ? 'belowXl' : position < SHOWN_2XL ? 'below2xl' : 'yes';
    const iconFill = {
        no: 'fill-color_icons',
        belowXl: 'fill-color_icons md:fill-white md:dark:fill-background xl:fill-color_icons xl:dark:fill-color_icons',
        below2xl: 'fill-color_icons md:fill-white md:dark:fill-background 2xl:fill-color_icons 2xl:dark:fill-color_icons',
        yes: 'fill-color_icons md:fill-white md:dark:fill-background',
    }[inMenu];
    // While a seasonal event is near, its entry wears the season's emoji, and a dot while it is live.
    const { today, event } = useSeason();
    const eventLive = Boolean(today && event && eventPhase(today, event) === 'live');
    // In the row beside the logo the emoji waits for wide screens, so the search field keeps its room.
    const label = (href: NavHref, text: string, compact = false) =>
        href === '/events' && event ? (
            <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className={compact ? 'hidden xl:inline' : undefined}>{event.emoji}</span>
                {text}
                {eventLive ? <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> : null}
            </span>
        ) : (
            text
        );
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    // D3b: a guest tells or changes their age band here (device only); accounts use the birth year (D3).
    const identityKind = useOptionalPlayer()?.identity?.kind;
    const guest = identityKind === 'guest' || identityKind === 'ephemeral';
    const [ageOpen, setAgeOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuIconRef = useRef<HTMLImageElement>(null);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleClickOutside = (event: MouseEvent) => {
        if (
            menuRef.current &&
            !menuRef.current.contains(event.target as Node) &&
            menuIconRef.current &&
            !menuIconRef.current.contains(event.target as Node)
        ) {
            setIsMobileMenuOpen(false);
        }
    };

    useEffect(() => {
        if (!isMobileMenuOpen) return;
        // Escape closes the menu and gives focus back to its button, as in any native menu.
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setIsMobileMenuOpen(false);
            menuIconRef.current?.querySelector('button')?.focus();
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', onKey);
        };
    }, [isMobileMenuOpen]);
    
    return (
        <>
            {/* The brand mark sits outside the desktop-only row below: this
                block used to live inside `hidden md:flex`, which is why phones
                showed no logo at all. */}
            <Link
                href="/"
                aria-label={t('a11y.homeLink')}
                className="mr-1 flex items-center sm:mr-6 transition-transform duration-200 hover:scale-105"
            >
                <Logo className="h-8 w-auto shrink-0 sm:h-9" />
            </Link>

            {/* The first entries, as many as fit; the menu button has them all. */}
            <div className="hidden md:flex shrink-0 items-center gap-1 lg:gap-2">
                {NAV_ITEMS.slice(0, SHOWN_2XL).map((item, i) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={item.href === active ? 'page' : undefined}
                        className={`${i < SHOWN_MD ? '' : i < SHOWN_XL ? 'hidden xl:inline-block ' : 'hidden 2xl:inline-block '}whitespace-nowrap rounded-lg px-3 py-2 text-base transition duration-200 select-none ${
                            item.href === active ? ACTIVE : 'font-medium text-color_text hover:bg-color_hover hover:shadow-md'
                        }`}
                    >
                        {label(item.href, t(item.label), true)}
                    </Link>
                ))}
            </div>

            {/* MENU BUTTON */}
            <div className="flex items-center" ref={menuIconRef}>
                <button
                    className={`flex h-11 w-11 items-center justify-center rounded-lg hover:bg-color_hover transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                        { no: "", belowXl: "md:bg-color_accent xl:bg-transparent", below2xl: "md:bg-color_accent 2xl:bg-transparent", yes: "md:bg-color_accent" }[inMenu]
                    }`}
                    onClick={toggleMobileMenu}
                    type="button"
                    aria-label={t('nav.menu')}
                    aria-expanded={isMobileMenuOpen}
                    aria-controls="navbar-menu"
                >
                    {isMobileMenuOpen ? (
                        <MenuOpen className={`h-6 w-6 ${iconFill}`} />
                    ) : (
                        <MenuClose className={`h-6 w-6 ${iconFill}`} />
                    )}
                </button>
            </div>

            {/* MENU MOBILE */}
            {isMobileMenuOpen && (
                <div className="absolute top-full left-0 right-0 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-color_sec shadow-xl border-b border-border_detail z-50" ref={menuRef} id="navbar-menu">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex flex-col gap-1 sm:grid sm:grid-cols-2 sm:gap-2">
                            {NAV_ITEMS.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={toggleMobileMenu}
                                    aria-current={item.href === active ? 'page' : undefined}
                                    className={`flex min-h-12 items-center rounded-lg px-4 py-3 transition duration-200 select-none ${
                                        item.href === active ? ACTIVE : 'font-medium text-color_text hover:bg-color_hover'
                                    }`}
                                >
                                    {/* The events entry already wears the season's emoji in its label: no second icon. */}
                                    <span aria-hidden="true" className="mr-3 flex h-5 w-5 shrink-0 items-center justify-center text-sm">
                                        {item.href === '/events' && event ? event.emoji : ICONS[item.href]}
                                    </span>
                                    {item.href === '/events' && event ? (
                                        <span className="inline-flex items-center gap-1.5">
                                            {t(item.label)}
                                            {eventLive ? <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> : null}
                                        </span>
                                    ) : (
                                        t(item.label)
                                    )}
                                </Link>
                            ))}
                        </div>
                        {guest ? (
                            <div className="mt-2 border-t border-border_detail pt-2">
                                <button
                                    type="button"
                                    data-testid="menu-guest-age"
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        setAgeOpen(true);
                                    }}
                                    className="flex min-h-12 w-full items-center rounded-lg px-4 py-3 text-left font-medium text-color_text transition duration-200 hover:bg-color_hover select-none"
                                >
                                    <span aria-hidden="true" className="mr-3 flex h-5 w-5 shrink-0 items-center justify-center text-sm">🎂</span>
                                    {t('guestAge.menu')}
                                </button>
                            </div>
                        ) : null}
                        {/* Phones only: the bar keeps its width for 44px buttons, so the theme switch lives here. */}
                        <div className="mt-2 border-t border-border_detail pt-2 sm:hidden">
                            <ThemeToggle withLabel onDone={toggleMobileMenu} />
                        </div>
                    </div>
                </div>
            )}
            {ageOpen && guest ? <GuestAgeAsk variant="sheet" onDone={() => setAgeOpen(false)} /> : null}
        </>
    )
}