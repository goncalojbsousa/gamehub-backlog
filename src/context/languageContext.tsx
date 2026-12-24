'use client'

import React, { createContext, useContext, useEffect, useCallback, useMemo, useRef, useState } from 'react';
import { defaultLocale, dirOf, LOCALE_COOKIE, LOCALE_STORAGE_KEY, type LocaleCode } from '@/src/constants/locales';
import type { Catalogue, TranslationKey } from '@/src/constants/i18n/vi';
import { viStrings, addViStrings } from '@/src/constants/i18n/vi-strings';
import { loadCatalogue } from '@/src/constants/i18n/load';
import { INSERTED, ssrCatalogue, useUsedStrings } from '@/src/lib/i18n/ssr-catalogue';

/**
 * The page carries only the Vietnamese strings its own files name (see
 * tools/i18n/vi-split.cjs). A key built in a way the build cannot see is
 * fetched with the rest of vi.ts the first time it is asked for, once.
 */
let allVi: Promise<boolean> | null = null;
const loadAllVi = (): Promise<boolean> =>
    (allVi ??= import('@/src/constants/i18n/vi').then(
        (m) => {
            addViStrings(m.default);
            return true;
        },
        () => {
            allVi = null;
            return false;
        },
    ));

/**
 * Strings of another language that the server used for this page, written into
 * the HTML by useUsedStrings (ssr-catalogue.ts) before the markup that shows them (doc 52, mục 5).
 * The browser reads them while it hydrates, so the first render matches the
 * server's without downloading the catalogue first.
 */
type InsertedStrings = Partial<Record<LocaleCode, Partial<Catalogue>>>;
function inserted(locale: LocaleCode): Partial<Catalogue> | undefined {
    if (typeof window === 'undefined') return undefined;
    // Created when missing: a script streamed later adds to this same object.
    const w = window as unknown as Record<string, InsertedStrings | undefined>;
    const all = (w[INSERTED] ??= {});
    return (all[locale] ??= {});
}

/** Whole catalogues downloaded in this tab, so a later page in the same language renders at once. */
const loaded: Partial<Record<LocaleCode, Catalogue>> = {};

/**
 * Values substituted into `{placeholder}` tokens inside a translated string.
 * e.g. `t('search.resultsFor', { count: 12, term: 'doom' })`
 */
type TranslateParams = Record<string, string | number>;

type LanguageContextType = {
    /** The language of the page: its address decides (`/en/...` is English, no prefix is Vietnamese). */
    locale: LocaleCode;
    dir: 'ltr' | 'rtl';
    t: (key: TranslationKey, params?: TranslateParams) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/** Stores a choice made by the visitor: localStorage for this browser, the cookie for the middleware (doc 52, mục 8). */
export function storeLocaleChoice(locale: LocaleCode): void {
    try {
        localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
        // private mode: the cookie below still works
    }
    try {
        document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
    } catch {
        // cookies blocked: the address still decides the language
    }
}

/**
 * LanguageProvider - the language of the page and its strings.
 *
 * The language comes from the address (`src/app/[lang]/layout.tsx`), so the
 * server renders the page in it and the page stays prebuilt. Vietnamese is in
 * every page (the strings its own files use). For another language the server
 * uses the whole catalogue and writes the strings it used into the HTML; after
 * the page is shown the browser downloads the rest of the catalogue, for what
 * appears later (menus, dialogs, the next page).
 */
export const LanguageProvider: React.FC<{ locale: LocaleCode; children: React.ReactNode }> = ({ locale, children }) => {
    // Bumped when a download (whole catalogue, rest of Vietnamese) arrives.
    const [version, setVersion] = useState(0);

    const strings = useMemo<Partial<Catalogue>>(() => {
        if (locale === defaultLocale) return viStrings;
        return loaded[locale] ?? ssrCatalogue(locale) ?? inserted(locale) ?? {};
        // `version` re-reads `loaded` after a download.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locale, version]);

    // The rest of the catalogue, once the page is up.
    useEffect(() => {
        if (locale === defaultLocale || loaded[locale]) return;
        let live = true;
        loadCatalogue(locale).then(
            (catalogue) => {
                loaded[locale] = catalogue;
                if (live) setVersion((v) => v + 1);
            },
            (error) => console.error(`Language "${locale}" could not be loaded`, error),
        );
        return () => {
            live = false;
        };
    }, [locale]);

    // Server only (a no-op in the browser build): record the keys used and write their strings into the HTML.
    const record = useUsedStrings(locale, (key) => strings[key] ?? viStrings[key]);

    const [fills, setFilled] = useState(0);
    const filled = useRef(false);
    const missing = useCallback((key: string) => {
        if (typeof window === 'undefined' || filled.current) return;
        filled.current = true;
        console.warn(`[i18n] "${key}" was not in this page's strings; loading all Vietnamese strings.`);
        void loadAllVi().then((ok) => ok && setFilled(1));
    }, []);

    const t = useCallback(
        (key: TranslationKey, params?: TranslateParams) => {
            record?.(key);
            const template = strings[key] ?? viStrings[key];
            if (template === undefined) {
                // An own game's name is not in the page's strings on purpose: gameTitle() shows the game's `title`.
                if (!key.startsWith('owngame.')) missing(key);
                return '';
            }
            if (!params) return template;
            // Replace every {token} that has a matching entry; unknown tokens stay visible
            return template.replace(/\{(\w+)\}/g, (match, name: string) =>
                Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
            );
        },
        // `fills`: the rest of vi.ts goes into the same `viStrings` object, so only a new `t` makes the page draw it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [strings, missing, record, fills]
    );

    const dir = dirOf(locale);

    const value = useMemo(() => ({ locale, dir, t }), [locale, dir, t]);
    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

/**
 * Hook giving components access to the active language
 */
export const useLanguage = (): LanguageContextType => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
