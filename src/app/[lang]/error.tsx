'use client'

import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';

interface ErrorProps {
    error: Error;
    reset: () => void;
}

const pill =
    'inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

/**
 * A page that broke while rendering. Same layout as the 404 page: a calm
 * title, one line of plain words (no error name, which means nothing to a
 * player), "Try again" first, then a way into a game so it is never a dead end.
 */
export default function Error({ reset }: ErrorProps) {
    const { t } = useLanguage();

    return (
        <div className="relative flex min-h-screen flex-col justify-between pt-20 transition-colors duration-200 sm:pt-32 lg:pt-24">
            <Navbar />
            <main className="container mx-auto flex max-w-xl flex-grow flex-col justify-center px-4 py-12 text-color_text">
                <h1 className="text-2xl font-bold sm:text-3xl">{t('error.title')}</h1>
                <p className="mt-2 text-color_text_sec">{t('error.text')}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                    <button type="button" onClick={reset} className={`${pill} bg-color_accent text-white hover:opacity-90 dark:text-background`}>
                        {t('error.retry')}
                    </button>
                    <Link href="/play" className={`${pill} border border-border_detail bg-color_sec text-color_text hover:bg-color_hover`}>
                        {t('play.nav')}
                    </Link>
                    <Link href="/" className={`${pill} border border-border_detail bg-color_sec text-color_text hover:bg-color_hover`}>
                        {t('error.home')}
                    </Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}
