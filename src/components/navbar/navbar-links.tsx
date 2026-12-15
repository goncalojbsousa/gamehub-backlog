'use client'

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/src/components/svg/logo";
import { MenuOpen } from "@/src/components/svg/menu/menu-open";
import { MenuClose } from "@/src/components/svg/menu/menu-close";
import { HomeIcon } from "@/src/components/svg/navigation/home-icon";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { PlayIcon } from "@/src/components/svg/navigation/play-icon";
import { useLanguage } from "@/src/context/languageContext";


export const NavbarLinks = () => {
    const { t } = useLanguage();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
        if (isMobileMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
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
                <Logo className="fill-color_icons h-9 w-auto shrink-0 sm:h-10" />
            </Link>

            <div className="hidden md:flex shrink-0 items-center gap-1 lg:gap-2">

                <Link 
                    href="/" 
                    className="whitespace-nowrap text-color_text text-base font-medium px-3 py-2 rounded-lg transition duration-200 hover:bg-color_hover hover:text-color_text hover:shadow-md select-none"
                >
                    {t('nav.home')}
                </Link>

                {/* Second game source: instant-play arcade. Kept next to Home,
                    not buried in a submenu, because it is the only place a
                    visitor can play something without an account. */}
                <Link
                    href="/play"
                    className="whitespace-nowrap text-color_text text-base font-medium px-3 py-2 rounded-lg transition duration-200 hover:bg-color_hover hover:text-color_text hover:shadow-md select-none"
                >
                    {t('play.nav')}
                </Link>

                {/* B3: today's challenge, open to guests. */}
                <Link
                    href="/daily"
                    className="whitespace-nowrap text-color_text text-base font-medium px-3 py-2 rounded-lg transition duration-200 hover:bg-color_hover hover:text-color_text hover:shadow-md select-none"
                >
                    {t('nav.daily')}
                </Link>

                {/* Level, XP, streak and badges (the former Passport) - open to
                    guests too, so the link is not gated on the session. */}
                <Link
                    href="/gamification"
                    className="hidden 2xl:inline-block whitespace-nowrap text-color_text text-base font-medium px-3 py-2 rounded-lg transition duration-200 hover:bg-color_hover hover:text-color_text hover:shadow-md select-none"
                >
                    {t('nav.gamification')}
                </Link>

                {/* Playground: the Portal's curation walkthrough — reads only
                    the bundled catalogue, so it needs no session either. */}
                <Link
                    href="/playground"
                    className="hidden 2xl:inline-block whitespace-nowrap text-color_text text-base font-medium px-3 py-2 rounded-lg transition duration-200 hover:bg-color_hover hover:text-color_text hover:shadow-md select-none"
                >
                    {t('nav.playground')}
                </Link>

                {/* A7: the IGDB side (PC/console tracking, prices) lives behind
                    this one entry; on narrower screens it is in the phone menu. */}
                <Link
                    href="/pc"
                    className="hidden 2xl:inline-block whitespace-nowrap text-color_text text-base font-medium px-3 py-2 rounded-lg transition duration-200 hover:bg-color_hover hover:text-color_text hover:shadow-md select-none"
                >
                    {t('nav.pcConsole')}
                </Link>

            </div>

            {/* MENU BUTTON */}
            <div className="md:hidden flex items-center" ref={menuIconRef}>
                <button
                    className="text-color_text p-2 rounded-lg transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                    onClick={toggleMobileMenu}
                    aria-label={t('nav.menu')}
                    aria-expanded={isMobileMenuOpen}
                >
                    {isMobileMenuOpen ? (
                        <MenuOpen className="fill-color_icons w-6 h-6" />
                    ) : (
                        <MenuClose className="fill-color_icons w-6 h-6" />
                    )}
                </button>
            </div>

            {/* MENU MOBILE */}
            {isMobileMenuOpen && (
                <div className="md:hidden absolute top-full left-0 right-0 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-color_sec shadow-xl border-b border-border_detail z-50" ref={menuRef}>
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex flex-col gap-2">
                            <Link 
                                href="/" 
                                onClick={toggleMobileMenu} 
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <HomeIcon className="mr-3 fill-color_icons w-5 h-5"/>
                                {t('nav.home')}
                            </Link>
                            <Link
                                href="/play"
                                onClick={toggleMobileMenu}
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <PlayIcon className="mr-3 fill-color_icons w-5 h-5" />
                                {t('play.nav')}
                            </Link>
                            <Link
                                href="/daily"
                                onClick={toggleMobileMenu}
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <span className="mr-3 flex h-5 w-5 items-center justify-center text-sm">★</span>
                                {t('nav.daily')}
                            </Link>
                            <Link
                                href="/gamification"
                                onClick={toggleMobileMenu}
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <span className="mr-3 flex h-5 w-5 items-center justify-center text-xs font-bold text-color_accent">XP</span>
                                {t('nav.gamification')}
                            </Link>
                            <Link
                                href="/playground"
                                onClick={toggleMobileMenu}
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <span className="mr-3 flex h-5 w-5 items-center justify-center text-sm">🕹</span>
                                {t('nav.playground')}
                            </Link>
                            <Link
                                href="/pc"
                                onClick={toggleMobileMenu}
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <span className="mr-3 flex h-5 w-5 items-center justify-center text-sm">🎮</span>
                                {t('nav.pcConsole')}
                            </Link>
                            <Link
                                href="/search"
                                onClick={toggleMobileMenu} 
                                className="flex items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 select-none font-medium"
                            >
                                <SearchIcon className="mr-3 fill-color_icons w-5 h-5" />
                                {t('nav.search')}
                            </Link>

                        </div>
                    </div>
                </div>
            )}
        </>
    )
}