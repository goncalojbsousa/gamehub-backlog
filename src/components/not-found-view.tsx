'use client'

import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import { localePath } from '@/src/lib/i18n/locale-path';
import { SearchIcon } from '@/src/components/svg/search-icon';
import { ChipFlyButton } from '@/src/components/play/chip-launch/fly-button';

/**
 * A wrong link should still end in a game, not in an apology: the page asks
 * what they were looking for (the same /search the rest of the site uses) and
 * offers the three places a player most often wanted to be.
 */
export default function NotFoundView() {
    const { t, locale } = useLanguage();
    const ways = [
        { href: '/play', label: t('play.title') },
        { href: '/daily', label: t('nav.daily') },
        { href: '/', label: t('error.home') },
    ];

    return (
        <div className="relative flex min-h-screen flex-col justify-between pt-20 transition-colors duration-200 sm:pt-32 lg:pt-24">
            <Navbar />
            <main className="container mx-auto flex max-w-xl flex-grow flex-col justify-center px-4 py-12 text-color_text">
                <p aria-hidden="true" className="text-6xl font-black leading-none text-color_accent sm:text-7xl">404</p>
                <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{t('notFound.title')}</h1>
                <p className="mt-2 text-color_text_sec">{t('notFound.text')}</p>

                <div className="mt-6 flex items-center gap-2">
                    <form action={localePath('/search', locale)} method="get" role="search" className="relative min-w-0 flex-1">
                        <label htmlFor="not-found-search" className="sr-only">
                            {t('nav.searchPlaceholder')}
                        </label>
                        <input
                            id="not-found-search"
                            name="q"
                            type="search"
                            placeholder={t('nav.searchPlaceholder')}
                            className="w-full rounded-full border border-border_detail bg-color_sec py-3 pl-11 pr-4 text-color_text focus:border-border_detail_sec focus:ring-2 focus:ring-color_accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        />
                        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 fill-color_icons" />
                    </form>
                    <ChipFlyButton className="rounded-full" />
                </div>

                <ul className="mt-4 flex flex-wrap gap-2">
                    {ways.map((way, i) => (
                        <li key={way.href}>
                            <Link
                                href={way.href}
                                className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                                    i === 0
                                        ? 'bg-color_accent text-white hover:opacity-90 dark:text-background'
                                        : 'border border-border_detail text-color_text hover:bg-color_hover'
                                }`}
                            >
                                {way.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </main>
            <Footer />
        </div>
    );
}
