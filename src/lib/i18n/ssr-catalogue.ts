import { createElement, useRef, type ReactElement } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import type { LocaleCode } from '@/src/constants/locales';
import type { Catalogue, TranslationKey } from '@/src/constants/i18n/vi';
import { translations } from '@/src/constants/translations';

/**
 * Server half of the language context (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md, mục 5).
 * The browser build replaces this module with ssr-catalogue-browser.ts
 * (next.config.mjs), so none of it, and no catalogue, reaches the page's JavaScript.
 */

/** The full catalogue of a language while the server renders a page. */
export function ssrCatalogue(locale: LocaleCode): Catalogue | null {
    return (translations[locale] as Catalogue | undefined) ?? null;
}

/** Where the browser finds the strings the server used: `self.__G9K_I18N__[locale]`. */
export const INSERTED = '__G9K_I18N__';

/** JSON for an inline script: `<` escaped so a string can never close the tag. */
const scriptJson = (value: unknown): string =>
    JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/**
 * Records the keys this render translates (returns the recorder `t()` calls)
 * and, before each part of the HTML is sent, writes the strings not sent yet
 * into an inline script. Vietnamese needs nothing: its strings are in the page.
 */
export function useUsedStrings(locale: LocaleCode, read: (key: TranslationKey) => string | undefined): ((key: string) => void) | null {
    const used = useRef<Set<string> | null>(null);
    const sent = useRef<Set<string>>(new Set());
    if (locale !== 'vi' && !used.current) used.current = new Set();
    useServerInsertedHTML((): ReactElement | null => {
        if (!used.current) return null;
        const fresh: Record<string, string> = {};
        for (const key of used.current) {
            if (sent.current.has(key)) continue;
            sent.current.add(key);
            const value = read(key as TranslationKey);
            if (value !== undefined) fresh[key] = value;
        }
        if (!Object.keys(fresh).length) return null;
        // Merged into one object per language, which the hydrating page already holds.
        const code = `(function(w,l,s){var a=w.${INSERTED}=w.${INSERTED}||{};a[l]=Object.assign(a[l]||{},s)})(self,${scriptJson(locale)},${scriptJson(fresh)})`;
        return createElement('script', { dangerouslySetInnerHTML: { __html: code } });
    });
    const set = used.current;
    return set ? (key) => set.add(key) : null;
}
