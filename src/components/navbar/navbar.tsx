'use client'

import { SearchInput } from "@/src/components/navbar/search/navbar-search";
import NavbarSession, { NavbarSessionFallback } from "@/src/components/navbar/navbar-session";
import { NavbarLinks } from "@/src/components/navbar/navbar-links";
import ThemeToggle from "../theme-toggle";
import LanguageToggle from "@/src/components/language-toggle";
import { Suspense } from "react";

/**
 * Main navigation bar component
 * Displays navigation links, search functionality, theme toggle, and user authentication status
 * Handles responsive design and user state synchronization
 */
export const Navbar = () => {

    return (
        <div className="bg-color_sec fixed top-0 left-0 w-full z-50 flex items-center justify-between p-4 lg:px-8 transition-all duration-200 h-16 shadow-lg border-b border-border_detail backdrop-blur-sm">
            {/* Left section - Navigation links */}
            <div className="flex items-center">
                <NavbarLinks />
            </div>

            {/* Center section - Search functionality (hidden on mobile) */}
            <div className="hidden md:flex flex-grow justify-center max-w-2xl mx-8">
                <SearchInput />
            </div>

            {/* Right section - Theme toggle and user authentication */}
            <div className="flex items-center gap-4">
                {/* Language switcher */}
                <div className="flex items-center">
                    <LanguageToggle />
                </div>

                {/* Theme toggle button */}
                <div className="flex items-center">
                    <ThemeToggle />
                </div>
                
                {/* The account menu or the sign-in button. Behind its own
                    boundary: it is the only part of the navbar that needs the
                    session, and holding the whole document back for it was
                    costing the homepage its first paint. */}
                <Suspense fallback={<NavbarSessionFallback />}>
                    <NavbarSession />
                </Suspense>
            </div>
        </div>
    );
}