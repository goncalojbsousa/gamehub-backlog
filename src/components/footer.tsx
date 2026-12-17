'use client'

import { Manifesto } from "@/src/components/manifesto";
import { useEffect, useState } from 'react';
import Link from "next/link";
import { IGDBIcon } from "@/src/components/svg/igdb";
import { useLanguage } from "@/src/context/languageContext";

/**
 * Footer component - Site-wide footer with navigation and attribution
 * Provides consistent footer across all pages with navigation links, legal information,
 * and proper attribution to external data sources
 * 
 * @returns JSX element representing the complete footer
 */
/** `playing`: under a game the founders' line stays out, so a game page shows only the game. */
export const Footer = ({ playing = false }: { playing?: boolean } = {}) => {
    const { t } = useLanguage();
    // Read from the clock rather than typed: a copyright line is the one place a
    // stale year is guaranteed to be noticed.
    // The page may have been built last year: the browser's clock has the last word.
    const [year, setYear] = useState(() => new Date().getFullYear());
    useEffect(() => setYear(new Date().getFullYear()), []);

    return (
        <footer className="relative bg-gradient-to-b from-color_sec to-color_main border-t border-border_detail">
            {/* Background pattern overlay */}
            <div className="absolute inset-0 opacity-5">
            </div>

            <div className="relative z-10 container mx-auto px-4 lg:px-8 py-12">
                {/* Main footer content grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    {/* Navigation links section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-color_text mb-4">{t('footer.navigation')}</h3>
                        <div className="space-y-2">
                            <Link 
                                href="/" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('nav.home')}
                            </Link>
                            <Link 
                                href="/search" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('nav.search')}
                            </Link>
                        </div>
                    </div>

                    {/* Legal links section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-color_text mb-4">{t('footer.legal')}</h3>
                        <div className="space-y-2">
                            <Link 
                                href="/terms" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.terms')}
                            </Link>
                            <Link 
                                href="/privacy" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.privacy')}
                            </Link>
                            <Link 
                                href="/copyright" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.copyright')}
                            </Link>
                        </div>
                    </div>

                    {/* About section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-color_text mb-4">{t('footer.about')}</h3>
                        <div className="space-y-2">
                            <Link 
                                href="/about" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.aboutGame9K')}
                            </Link>
                            <Link 
                                href="/roadmap" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.roadmap')}
                            </Link>
                            <Link 
                                href="/parents" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.forParents')}
                            </Link>
                            <Link 
                                href="/studio" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                {t('footer.forStudios')}
                            </Link>
                            <Link 
                                href="/launchpad" 
                                className="block text-color_text_sec hover:text-color_text transition-colors duration-200 hover:translate-x-1 transform"
                            >
                                Launchpad
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Bottom section with copyright and attribution */}
                <div className="pt-8 border-t border-border_detail">
                    {playing ? null : <Manifesto variant="line" />}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        {/* Copyright notice */}
                        {/* A page built in December and opened in January differs by its year until the effect runs. */}
                        <div className="text-color_text_sec text-sm" suppressHydrationWarning>
                            © {year} Game9K. {t('footer.rights')}
                        </div>

                        {/* IGDB attribution link */}
                        <Link 
                            href="https://www.igdb.com" 
                            target="_blank" 
                            className="flex items-center gap-2 text-color_text_sec hover:text-color_text transition-colors duration-200 group"
                        >
                            <span className="text-sm">{t('footer.poweredBy')}</span>
                            <IGDBIcon className="fill-current w-6 h-6 group-hover:scale-110 transition-transform duration-200" />
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};
