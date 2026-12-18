'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/src/context/languageContext';
import { defaultLocale } from '@/src/constants/locales';
import { SEO_PAGES, brandTitle, seoPageOf } from '@/src/lib/seo/pages';

/**
 * Renames the browser tab in the player's language on the fixed public pages
 * (home, arcade, events…). The HTML keeps the Vietnamese title search engines
 * read: every language shares one address, so the server cannot know the
 * choice without giving up the prebuilt page. Pages that name themselves (a
 * game, a category, a profile) are left alone. Renders nothing.
 */
export function DocumentTitle() {
    const pathname = usePathname();
    const { locale, t } = useLanguage();

    useEffect(() => {
        if (locale === defaultLocale) return;
        const page = seoPageOf(pathname);
        if (!page) return;
        const wanted = brandTitle(t(SEO_PAGES[page].title));
        // Next writes the page's own (Vietnamese) title when its metadata
        // arrives, which can be after this effect: put ours back each time.
        const apply = () => {
            if (document.title !== wanted) document.title = wanted;
        };
        apply();
        const watch = new MutationObserver(apply);
        watch.observe(document.head, { subtree: true, childList: true, characterData: true });
        return () => watch.disconnect();
    }, [pathname, locale, t]);

    return null;
}
