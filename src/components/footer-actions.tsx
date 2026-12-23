'use client';

import { usePathname } from '@/src/lib/i18n/locale-router';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';

/**
 * The two buttons at the very bottom of a page, as on CrazyGames: "Game ngẫu nhiên" and
 * "Lên đầu trang". The dice is a plain link to /random (a server redirect), so it costs no
 * catalogue bytes and works before the page is interactive; on a game page it never draws
 * the same game again.
 */
export function FooterActions() {
    const { t, locale } = useLanguage();
    const pathname = usePathname() ?? '';
    const playing = /^\/play\/([^/]+)/.exec(pathname)?.[1];
    const href = localePath(playing ? `/random?from=${encodeURIComponent(decodeURIComponent(playing))}` : '/random', locale);

    const toTop = () => {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        // Keyboard and screen-reader users land where the eye does.
        const main = document.querySelector<HTMLElement>('main, h1');
        if (main) {
            if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
            main.focus({ preventScroll: true });
        }
    };

    const pill =
        'inline-flex min-h-11 items-center gap-2 rounded-full border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text transition-colors hover:border-color_accent hover:text-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return (
        <div data-testid="footer-actions" className="flex flex-wrap items-center justify-center gap-3">
            <a href={href} rel="nofollow" className={pill} data-testid="random-game">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="4" />
                    <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
                    <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
                    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
                    <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
                    <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
                </svg>
                {t('footer.randomGame')}
            </a>
            <button type="button" onClick={toTop} className={pill} data-testid="back-to-top">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5" />
                    <path d="m5 12 7-7 7 7" />
                </svg>
                {t('footer.backToTop')}
            </button>
        </div>
    );
}
