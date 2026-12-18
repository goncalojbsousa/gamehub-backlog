'use client';

import { useEffect, useState } from 'react';
import type { LocaleCode } from '@/src/constants/locales';

/** The ten languages a page's own wording downloads on demand: Vietnamese and English are already in the page. */
export type LazyLocale = Exclude<LocaleCode, 'vi' | 'en'>;
export type CopyLoaders<T> = Record<LazyLocale, () => Promise<{ default: T }>>;

/**
 * Wording of one page (studio, playground, launchpad, family) in the visitor's
 * language. Same idea as the main catalogue in `src/constants/i18n/load.ts`:
 * Vietnamese and English ship with the page, the other ten load when chosen,
 * so a page's bundle does not grow with each language. English shows while
 * that download is on its way.
 */
export function usePageCopy<T>(locale: LocaleCode, vi: T, en: T, loaders: CopyLoaders<T>): T {
    const [loaded, setLoaded] = useState<{ locale: LocaleCode; copy: T } | null>(null);
    useEffect(() => {
        if (locale === 'vi' || locale === 'en' || loaded?.locale === locale) return;
        let live = true;
        loaders[locale]()
            .then((m) => live && setLoaded({ locale, copy: m.default }))
            .catch(() => {});
        return () => {
            live = false;
        };
    }, [locale, loaders, loaded?.locale]);
    if (locale === 'vi') return vi;
    if (locale !== 'en' && loaded?.locale === locale) return loaded.copy;
    return en;
}
