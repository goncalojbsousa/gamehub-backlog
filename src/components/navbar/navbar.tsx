'use client'

import { useState } from "react";
import { NavbarLinks } from "@/src/components/navbar/navbar-links";
import NavbarSession from "@/src/components/navbar/navbar-session";
import { SearchInput } from "@/src/components/navbar/search/navbar-search";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { MenuOpen } from "@/src/components/svg/menu/menu-open";
import ThemeToggle from "../theme-toggle";
import LanguageToggle from "@/src/components/language-toggle";
import GamificationHud from "@/src/components/gamification-hud";
import { useLanguage } from "@/src/context/languageContext";
import { SeasonLights } from '@/src/components/season/season-lights';
import { useHideBarOnScroll } from '@/src/lib/mobile/phone-landscape';

/**
 * Main navigation bar component
 * Displays navigation links, search functionality, theme toggle, and user authentication status
 * Handles responsive design and user state synchronization
 *
 * One bar, three widths.
 *
 * `lg` and up: the original single row - wordmark, links, search, pills, session.
 *
 * `sm` to `lg`: there is no longer room for all of that in one row. The field
 * used to sit between the links and the pills and was the first thing to be
 * squeezed, down to a couple of visible characters. It now gets a second row of
 * its own, full width, which is also where a tablet keyboard benefits most.
 *
 * Phones: a second row would permanently eat a fifth of the screen, so the
 * field is behind a search button and opens as a panel over the page instead of
 * pushing it down. Previously the field was `hidden md:flex`, i.e. on a phone
 * the combobox did not exist at all - the only way to search was to open the
 * hamburger and go to the `search` page. The session control also collapses to
 * its icon here, because the full sign-in label was overflowing the bar.
 *
 * A phone turned sideways (`phone-land:`) is as wide as a tablet but only
 * ~320-430px tall: it gets the upright phone's one-row bar and search button,
 * and the bar slides away while scrolling down (back on any scroll up).
 */
export const Navbar = () => {
    const { t } = useLanguage();
    const [isPhoneSearchOpen, setIsPhoneSearchOpen] = useState(false);
    const tucked = useHideBarOnScroll(isPhoneSearchOpen);

    return (
        <div
            data-testid="site-bar"
            data-tucked={tucked ? 'on' : undefined}
            className={`bg-color_sec fixed top-0 left-0 z-50 flex w-full flex-col px-3 py-4 transition duration-200 shadow-lg border-b border-border_detail backdrop-blur-sm sm:px-4 lg:px-8 phone-land:py-3 motion-reduce:transition-none ${tucked ? '-translate-y-[calc(100%+12px)]' : ''}`}
        >
            <SeasonLights />
            <div className="flex h-8 items-center justify-between">
                {/* Left section - Navigation links */}
                <div className="flex shrink-0 items-center">
                    <NavbarLinks />
                </div>

                {/* Center section - Search functionality.
                    Full row only from `lg`; below that it moves to its own row
                    so it can use the whole width instead of the leftovers. */}
                <div className="hidden lg:flex min-w-[10rem] flex-grow justify-center max-w-2xl mx-4 2xl:mx-8">
                    <SearchInput />
                </div>

                {/* Right section - Theme toggle and user authentication */}
                <div className="flex min-w-0 items-center whitespace-nowrap sm:gap-4">
                    {/* Phone-only search trigger. `sm:hidden` because from `sm`
                        up the field is permanently on screen below. */}
                    <button
                        type="button"
                        onClick={() => setIsPhoneSearchOpen((open) => !open)}
                        aria-label={isPhoneSearchOpen ? t('nav.closeSearch') : t('nav.openSearch')}
                        aria-expanded={isPhoneSearchOpen}
                        aria-controls="navbar-phone-search"
                        data-snow-start=""
                        className="sm:hidden phone-land:flex flex h-11 w-11 items-center justify-center rounded-full bg-color_main text-color_text transition-colors hover:bg-color_sec focus:outline-none focus-visible:ring-2 focus-visible:ring-color_accent"
                    >
                        {isPhoneSearchOpen ? (
                            <MenuOpen className="w-5 h-5 fill-color_icons" />
                        ) : (
                            <SearchIcon className="w-5 h-5 fill-color_icons" />
                        )}
                    </button>

                    {/* Level HUD: shows once a guest or a member has XP. From 1360px
                        only, and the one item here allowed to shrink (its title
                        truncates), so it can never push the sign-in button off
                        a laptop screen. */}
                    <GamificationHud className="hidden shrink min-[1360px]:inline-flex" />

                    {/* Language switcher */}
                    <div className="flex items-center">
                        <LanguageToggle />
                    </div>

                    {/* Theme toggle: in the menu on phones, where the bar
                        has no width left for one more 44px button. */}
                    <div className="hidden sm:flex items-center">
                        <ThemeToggle />
                    </div>

                    {/* The account menu or the sign-in button, once the session is known. */}
                    <NavbarSession />
                </div>
            </div>

            {/* Second row, tablets: permanent, so the combobox is always one
                tap away and never competes with the pills for width. */}
            <div className="mt-3 hidden w-full sm:block lg:hidden phone-land:hidden">
                <SearchInput />
            </div>

            {/* Second row, phones: only while the trigger is open, so the bar
                stays one row tall the rest of the time. It extends the fixed bar
                downwards instead of shifting the page, and it unmounts on close
                so a half-typed query does not survive a toggle. */}
            {isPhoneSearchOpen && (
                <div id="navbar-phone-search" className="mt-3 w-full sm:hidden phone-land:block">
                    <SearchInput autoFocus />
                </div>
            )}
        </div>
    );
}
