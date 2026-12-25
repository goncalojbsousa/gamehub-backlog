'use client';

import { use } from 'react';
import type { LocaleCode } from '@/src/constants/locales';

/** The ten languages a page's own wording downloads on demand: Vietnamese and English are already in the page. */
export type LazyLocale = Exclude<LocaleCode, 'vi' | 'en'>;
export type CopyLoaders<T> = Record<LazyLocale, () => Promise<{ default: T }>>;

/** One download per page wording and language, kept so React can read it again without waiting. */
const downloads = new WeakMap<object, Map<LocaleCode, Promise<unknown>>>();

function download<T>(loaders: CopyLoaders<T>, locale: LazyLocale): Promise<T> {
    let byLocale = downloads.get(loaders);
    if (!byLocale) downloads.set(loaders, (byLocale = new Map()));
    let promise = byLocale.get(locale) as Promise<T> | undefined;
    if (!promise) {
        promise = loaders[locale]().then((m) => m.default);
        byLocale.set(locale, promise);
        // A failed download may be tried again on the next page.
        promise.catch(() => byLocale?.delete(locale));
    }
    return promise;
}

/**
 * Wording of one page (studio, playground, launchpad, family) in the page's
 * language. Vietnamese and English ship with the page; the other ten are
 * separate files, so a page's bundle does not grow with each language.
 *
 * Since the language is in the address (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md)
 * the server renders the page in it: React waits for the language file (`use`)
 * while it renders on the server and again while the page hydrates in the
 * browser, so both show the same words and the HTML is already translated.
 */
export function usePageCopy<T>(locale: LocaleCode, vi: T, en: T, loaders: CopyLoaders<T>): T {
    if (locale === 'vi') return vi;
    if (locale === 'en') return en;
    return use(download(loaders, locale));
}
