'use client'

import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import {
    defaultLocale,
    isLocaleCode,
    locales,
    LOCALE_STORAGE_KEY,
    type LocaleCode,
} from '@/src/constants/locales';
import { translations, type TranslationKey } from '@/src/constants/translations';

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
    dir: 'ltr' | 'rtl';                          // Text direction for the active locale
    t: (key: TranslationKey, params?: TranslateParams) => string; // Translate a UI string
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * LanguageProvider - Manages the active UI language
 *
 * Persists the choice in localStorage (key: `language`), keeps <html lang> and
 * <html dir> in sync, and listens for changes made in other browser tabs.
 * Defaults to Vietnamese.
 */
export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [locale, setLocaleState] = useState<LocaleCode>(defaultLocale);
    const [mounted, setMounted] = useState(false); // Prevents hydration mismatch

    // Restore the stored language and keep multiple tabs in sync
    useEffect(() => {
        try {
            const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
            if (isLocaleCode(stored)) {
                setLocaleState(stored);
            }
        } catch {
            // localStorage unavailable (private mode, blocked cookies) - keep default
        }
        setMounted(true);

        const handleStorage = (event: StorageEvent) => {
            if (event.key === LOCALE_STORAGE_KEY && isLocaleCode(event.newValue)) {
                setLocaleState(event.newValue);
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    // Reflect the language on the document so screen readers and CSS can react
    useEffect(() => {
        const meta = locales.find((l) => l.code === locale);
        document.documentElement.lang = locale;
        document.documentElement.dir = meta?.dir ?? 'ltr';

        if (mounted) {
            try {
                localStorage.setItem(LOCALE_STORAGE_KEY, locale);
            } catch {
                // Ignore write failures - the UI still works for this session
            }
        }
    }, [locale, mounted]);

    const setLocale = useCallback((next: LocaleCode) => {
        setLocaleState(next);
    }, []);

    const t = useCallback(
        (key: TranslationKey, params?: TranslateParams) => {
            const template = translations[locale][key] ?? translations[defaultLocale][key];
            if (!params) return template;
            // Replace every {token} that has a matching entry; unknown tokens stay visible
            return template.replace(/\{(\w+)\}/g, (match, name: string) =>
                Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
            );
        },
        [locale]
    );

    const dir = useMemo(
        () => locales.find((l) => l.code === locale)?.dir ?? 'ltr',
        [locale]
    );

    return (
        <LanguageContext.Provider value={{ locale, setLocale, dir, t }}>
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
