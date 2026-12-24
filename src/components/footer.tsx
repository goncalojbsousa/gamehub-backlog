'use client'

import { Manifesto } from "@/src/components/manifesto";
import { useEffect, useState, type ReactNode } from 'react';
import Link from "@/src/components/locale-link";
import { usePathname } from "@/src/lib/i18n/locale-router";
import { FooterActions } from "@/src/components/footer-actions";
import { useNewsStrip } from "@/src/components/news/news-slot";
import { useLanguage } from "@/src/context/languageContext";
import type { TranslationKey } from "@/src/constants/translations";

/** The footer's columns: games first, then the legal pages, then who we are. */
const COLUMNS: { title: TranslationKey; links: { href: string; label: TranslationKey }[] }[] = [
    {
        title: 'footer.play',
        links: [
            { href: '/', label: 'nav.home' },
            { href: '/play', label: 'play.nav' },
            { href: '/events', label: 'nav.events' },
            { href: '/daily', label: 'nav.daily' },
            { href: '/news', label: 'nav.chip.news' },
            { href: '/wiki', label: 'nav.wiki' },
            { href: '/search', label: 'nav.search' },
        ],
    },
    {
        title: 'footer.legal',
        links: [
            { href: '/terms', label: 'footer.terms' },
            { href: '/privacy', label: 'footer.privacy' },
            { href: '/copyright', label: 'footer.copyright' },
            { href: '/security', label: 'footer.security' },
        ],
    },
    {
        title: 'footer.about',
        links: [
            { href: '/about', label: 'footer.aboutGame9K' },
            { href: '/roadmap', label: 'footer.roadmap' },
            { href: '/parents', label: 'footer.forParents' },
            { href: '/studio', label: 'footer.forStudios' },
            { href: '/launchpad', label: 'footer.launchpad' },
            { href: '/support', label: 'footer.support' },
            { href: '/press', label: 'footer.press' },
            { href: '/feedback', label: 'footer.feedback' },
        ],
    },
];

/**
 * Footer component - Site-wide footer with navigation and legal information,
 * ending with the "Game ngẫu nhiên" and "Lên đầu trang" buttons (as on CrazyGames)
 * 
 * @returns JSX element representing the complete footer
 */
/**
 * `playing`: under a game the founders' line stays out, so a game page shows only the game.
 * `news`: the "Bài khác của Chip" block above the footer. Left out, it is the layout's one; a game's page
 * passes its own (that game's guide first); null shows none, as on loading screens.
 */
export const Footer = ({ playing = false, news }: { playing?: boolean; news?: ReactNode } = {}) => {
    const { t } = useLanguage();
    const shared = useNewsStrip();
    // Góp ý names the page the player was on; they can untick it on /feedback.
    const pathname = usePathname();
    const hrefOf = (href: string) => (href === '/feedback' && pathname && pathname !== '/feedback' ? `/feedback?from=${encodeURIComponent(pathname)}` : href);
    // Read from the clock rather than typed: a copyright line is the one place a
    // stale year is guaranteed to be noticed.
    // The page may have been built last year: the browser's clock has the last word.
    const [year, setYear] = useState(() => new Date().getFullYear());
    useEffect(() => setYear(new Date().getFullYear()), []);

    return (
        <>
        {news === undefined ? shared : news}
        <footer className="relative bg-gradient-to-b from-color_sec to-color_main border-t border-border_detail">
            <div className="relative z-10 container mx-auto px-4 lg:px-8 py-12">
                {/* Three columns of links. The first one leads back into games, so the bottom of any page is never a dead end. */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
                    {COLUMNS.map((column) => (
                        <nav key={column.title} aria-label={t(column.title)}>
                            <h2 className="mb-2 text-base font-semibold text-color_text">{t(column.title)}</h2>
                            <ul>
                                {column.links.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={hrefOf(link.href)}
                                            className="flex min-h-11 items-center text-color_text_sec underline-offset-4 transition-colors duration-200 hover:text-color_text hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent sm:min-h-9"
                                        >
                                            {t(link.label)}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                </div>

                {/* Bottom section: copyright, random game, back to top */}
                <div className="pt-8 border-t border-border_detail">
                    {playing ? null : <Manifesto variant="line" />}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        {/* Copyright notice */}
                        {/* A page built in December and opened in January differs by its year until the effect runs. */}
                        <div className="text-color_text_sec text-sm" suppressHydrationWarning>
                            © {year} Game9K. {t('footer.rights')}
                        </div>

                        <FooterActions />
                    </div>
                </div>
            </div>
        </footer>
        </>
    );
};
