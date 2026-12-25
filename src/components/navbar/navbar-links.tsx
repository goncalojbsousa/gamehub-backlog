'use client'

import Link from "@/src/components/locale-link";
import { usePathname } from "@/src/lib/i18n/locale-router";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { Logo } from "@/src/components/svg/logo";
import { MenuOpen } from "@/src/components/svg/menu/menu-open";
import { MenuClose } from "@/src/components/svg/menu/menu-close";
import { useLanguage } from "@/src/context/languageContext";
import { NAV_ITEMS, activeNav, type NavHref } from "@/src/lib/activeNav";
import { useSeason } from "@/src/components/season/use-season";
import { eventPhase } from "@/src/lib/events/seasonal";
import dynamic from "next/dynamic";
import { useOptionalPlayer } from "@/src/context/playerContext";
import type NavbarMenuType from "@/src/components/navbar/navbar-menu";
import type ChipMenuType from "@/src/components/navbar/chip-menu";
import type NavbarPinType from "@/src/components/navbar/navbar-pin";

/** D3b: the guest age sheet loads only when "Tuổi của bạn" is tapped. */
const GuestAgeAsk = dynamic(() => import("@/src/components/age/guest-age-ask").catch(() => ({ default: () => null })), { ssr: false });

/** Entries that fit beside the logo from `md`, `xl` and `2xl` up. The rest are in the menu button, so the search field keeps its width. */
const SHOWN_MD = 3;
const SHOWN_XL = 4;
const SHOWN_2XL = 5;

/** The entry of the page being viewed: filled with the accent colour, so it reads at a glance in both themes. */
const ACTIVE = "bg-color_accent font-semibold text-white shadow-sm dark:text-background";

/**
 * The menu button's panel and the Chip dropdown are not in the first load of
 * any page (the home page is at its budget): a plain import() when the
 * browser is idle, or at once on a press, a hover or a focus.
 */
const loadMenu = () => import("@/src/components/navbar/navbar-menu").then((m) => m.default);
const loadChipMenu = () => import("@/src/components/navbar/chip-menu").then((m) => m.default);
const loadPin = () => import("@/src/components/navbar/navbar-pin").then((m) => m.default);
type MenuPanel = typeof NavbarMenuType;
type ChipPanel = typeof ChipMenuType;

function useLater<C extends ComponentType<never>>(load: () => Promise<C>) {
    const [Comp, setComp] = useState<C | null>(null);
    const get = useCallback(() => {
        // A page change can cut the download short (WebKit: ChunkLoadError). Nothing to show then;
        // the next press, hover or focus asks again.
        load().then((c) => setComp(() => c), () => {});
    }, [load]);
    return [Comp, get] as const;
}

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
    const label = (href: NavHref, text: string) =>
        href === '/events' && event ? (
            <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="hidden xl:inline">{event.emoji}</span>
                {text}
                {eventLive ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-400" /> : null}
            </span>
        ) : (
            text
        );
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    // D3b: a guest tells or changes their age band here (device only); accounts use the birth year (D3).
    const identityKind = useOptionalPlayer()?.identity?.kind;
    const guest = identityKind === 'guest' || identityKind === 'ephemeral';
    const [ageOpen, setAgeOpen] = useState(false);
    const menuIconRef = useRef<HTMLDivElement>(null);
    const [Menu, getMenu] = useLater<MenuPanel>(loadMenu);
    const [ChipList, getChipList] = useLater<ChipPanel>(loadChipMenu);
    const [Pin, getPin] = useLater<typeof NavbarPinType>(loadPin);
    /** The Chip dropdown: closed, or open with its first or last entry focused. */
    const [chipOpen, setChipOpen] = useState<'first' | 'last' | null>(null);
    const chipBox = useRef<HTMLDivElement>(null);

    // Both panels arrive while the browser is idle, so the first press opens at once.
    useEffect(() => {
        const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 2000));
        idle(() => {
            getMenu();
            getChipList();
            getPin();
        });
    }, [getMenu, getChipList, getPin]);

    const closeMenu = useCallback((back?: boolean) => {
        setIsMobileMenuOpen(false);
        if (back) menuIconRef.current?.querySelector('button')?.focus();
    }, []);

    const openChip = (focus: 'first' | 'last') => {
        getChipList();
        setChipOpen(focus);
    };
    const closeChip = useCallback((back: boolean) => {
        setChipOpen(null);
        if (back) chipBox.current?.querySelector('button')?.focus();
    }, []);
    // A press anywhere else closes the Chip dropdown.
    useEffect(() => {
        if (!chipOpen) return;
        const outside = (e: MouseEvent) => {
            if (!chipBox.current?.contains(e.target as Node)) setChipOpen(null);
        };
        document.addEventListener('mousedown', outside);
        return () => document.removeEventListener('mousedown', outside);
    }, [chipOpen]);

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
                {NAV_ITEMS.slice(0, SHOWN_2XL).map((item, i) => {
                    const shown = i < SHOWN_MD ? '' : i < SHOWN_XL ? 'hidden xl:block ' : 'hidden 2xl:block ';
                    const look = `whitespace-nowrap rounded-lg px-3 py-2 text-base transition duration-200 select-none ${
                        item.href === active ? ACTIVE : 'font-medium text-color_text hover:bg-color_hover hover:shadow-md'
                    }`;
                    // Chip: a menu button; his pages and two features drop down below it (chip-menu.tsx).
                    return item.href === '/chip' ? (
                        <div key={item.href} ref={chipBox} className={`${shown}relative`}>
                            <button
                                type="button"
                                data-testid="nav-chip"
                                aria-haspopup="menu"
                                aria-expanded={chipOpen !== null}
                                aria-controls={chipOpen ? 'chip-menu' : undefined}
                                aria-current={item.href === active ? 'page' : undefined}
                                onPointerEnter={getChipList}
                                onFocus={getChipList}
                                onClick={() => (chipOpen ? setChipOpen(null) : openChip('first'))}
                                onKeyDown={(e) => {
                                    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                                    e.preventDefault();
                                    openChip(e.key === 'ArrowUp' ? 'last' : 'first');
                                }}
                                className={`inline-flex items-center gap-1 ${look}`}
                            >
                                {t(item.label)}
                                <span aria-hidden="true" className={`text-xs transition-transform duration-200 motion-reduce:transition-none ${chipOpen ? 'rotate-180' : ''}`}>▾</span>
                            </button>
                            {chipOpen && ChipList ? <ChipList variant="menu" id="chip-menu" focus={chipOpen} onDone={closeChip} /> : null}
                        </div>
                    ) : (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={item.href === active ? 'page' : undefined}
                            className={`${shown.replace(/block/, 'inline-block')}${look}`}
                        >
                            {label(item.href, t(item.label))}
                        </Link>
                    );
                })}
            </div>

            {/* MENU BUTTON */}
            <div className="flex items-center" ref={menuIconRef}>
                <button
                    className={`flex h-11 w-11 items-center justify-center rounded-lg hover:bg-color_hover transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                        { no: "", belowXl: "md:bg-color_accent xl:bg-transparent", below2xl: "md:bg-color_accent 2xl:bg-transparent", yes: "md:bg-color_accent" }[inMenu]
                    }`}
                    onClick={() => {
                        getMenu();
                        setIsMobileMenuOpen((open) => !open);
                    }}
                    onPointerEnter={getMenu}
                    onTouchStart={getMenu}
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

            {Pin ? <Pin /> : null}

            {/* MENU MOBILE (navbar-menu.tsx) */}
            {isMobileMenuOpen && Menu ? (
                <Menu
                    active={active}
                    event={event ?? null}
                    eventLive={eventLive}
                    guest={guest}
                    buttonBox={menuIconRef}
                    onClose={closeMenu}
                    onAge={() => {
                        setIsMobileMenuOpen(false);
                        setAgeOpen(true);
                    }}
                />
            ) : null}
            {ageOpen && guest ? <GuestAgeAsk variant="sheet" onDone={() => setAgeOpen(false)} /> : null}
        </>
    )
}
