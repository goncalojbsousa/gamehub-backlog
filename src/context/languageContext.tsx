'use client'

import React, { createContext, useState, useContext, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    defaultLocale,
    isLocaleCode,
    locales,
    LOCALE_STORAGE_KEY,
    browserLocale,
    type LocaleCode,
} from '@/src/constants/locales';
import type { Catalogue, TranslationKey } from '@/src/constants/i18n/vi';
import { viStrings, addViStrings } from '@/src/constants/i18n/vi-strings';
import { loadCatalogue } from '@/src/constants/i18n/load';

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
 * Values substituted into `{placeholder}` tokens inside a translated string.
 * e.g. `t('search.resultsFor', { count: 12, term: 'doom' })`
 */
type TranslateParams = Record<string, string | number>;

/**
 * Type definition for language context
 * Mirrors the shape used by themeContext so the two providers feel consistent
 */
type LanguageContextType = {
    locale: LocaleCode;                          // Currently active locale
    setLocale: (locale: LocaleCode) => void;     // Switch language
    /** True while the language shown was guessed from the browser (no choice stored yet). */
    detected?: boolean;
    dir: 'ltr' | 'rtl';                          // Text direction for the active locale
    t: (key: TranslationKey, params?: TranslateParams) => string; // Translate a UI string
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * LanguageProvider - Manages the active UI language
 *
 * Vietnamese is part of every page (the strings that page uses). Another language is downloaded when it is
 * chosen, or right after the page opens when it was chosen before, and the
 * interface switches once the strings are here; if they cannot be fetched it
 * stays as it is.
 *
 * Persists the choice in localStorage (key: `language`), keeps <html lang> and
 * <html dir> in sync, and listens for changes made in other browser tabs.
 */
export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [active, setActive] = useState<{ locale: LocaleCode; strings: Catalogue }>({ locale: defaultLocale, strings: viStrings as Catalogue });
    const { locale, strings } = active;
    // The latest choice wins when two downloads overlap.
    const wanted = useRef<LocaleCode>(defaultLocale);
    // Until the stored choice is applied, the inline script in the layout has
    // already set the right <html lang/dir>: do not reset it to the default.
    const [settled, setSettled] = useState(false);
    // The language came from the browser, not from the visitor's own choice.
    const [detected, setDetected] = useState(false);

    const show = useCallback(async (next: LocaleCode): Promise<boolean> => {
        wanted.current = next;
        try {
            const loaded = await loadCatalogue(next);
            if (wanted.current !== next) return false;
            setActive({ locale: next, strings: loaded });
            return true;
        } catch (error) {
            console.error(`Language "${next}" could not be loaded`, error);
            return false;
        } finally {
            setSettled(true);
        }
    }, []);

    // Restore the stored language and keep multiple tabs in sync
    useEffect(() => {
        let stored: string | null = null;
        try {
            stored = localStorage.getItem(LOCALE_STORAGE_KEY);
        } catch {
            // localStorage unavailable (private mode, blocked cookies) - keep default
        }
        if (isLocaleCode(stored)) {
            void show(stored);
        } else {
            // Never picked a language: follow the browser. Not stored, so the
            // switcher stays the one place a choice is saved.
            const guess = browserLocale(navigator.languages?.length ? navigator.languages : [navigator.language], navigator.userAgent);
            void show(guess ?? defaultLocale);
            if (guess && guess !== defaultLocale) setDetected(true);
        }

        const handleStorage = (event: StorageEvent) => {
            if (event.key === LOCALE_STORAGE_KEY && isLocaleCode(event.newValue)) void show(event.newValue);
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [show]);

    // Reflect the language on the document so screen readers and CSS can react
    useEffect(() => {
        if (!settled) return;
        document.documentElement.lang = locale;
        document.documentElement.dir = locales.find((l) => l.code === locale)?.dir ?? 'ltr';
    }, [locale, settled]);

    const setLocale = useCallback(
        (next: LocaleCode) => {
            setDetected(false);
            void show(next).then((shown) => {
                if (!shown) return;
                try {
                    localStorage.setItem(LOCALE_STORAGE_KEY, next);
                } catch {
                    // Ignore write failures - the UI still works for this session
                }
            });
        },
        [show]
    );

    // Bumped when the rest of vi.ts arrived for a key this page did not carry.
    const [filled, setFilled] = useState(0);
    const missing = useCallback((key: string) => {
        if (typeof window === 'undefined') return;
        console.warn(`[i18n] "${key}" was not in this page's strings; loading all Vietnamese strings.`);
        void loadAllVi().then((ok) => ok && setFilled(1));
    }, []);

    const t = useCallback(
        (key: TranslationKey, params?: TranslateParams) => {
            const template = strings[key] ?? viStrings[key];
            if (template === undefined) {
                if (!filled) missing(key);
                return '';
            }
            if (!params) return template;
            // Replace every {token} that has a matching entry; unknown tokens stay visible
            return template.replace(/\{(\w+)\}/g, (match, name: string) =>
                Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
            );
        },
        [strings, filled, missing]
    );

    const dir = useMemo(
        () => locales.find((l) => l.code === locale)?.dir ?? 'ltr',
        [locale]
    );

    return (
        <LanguageContext.Provider value={{ locale, setLocale, dir, t, detected }}>
            {children}
        </LanguageContext.Provider>
    );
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
