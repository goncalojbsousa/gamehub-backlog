'use client';

import { useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { LOCALE_STORAGE_KEY } from '@/src/constants/locales';

/**
 * Keeps a `language` cookie in sync with the active locale.
 *
 * The switcher stores the choice in localStorage, which only the browser can
 * read. Server components are the ones that need it: `<html lang>`, `<html dir>`
 * and the page metadata are rendered on the server, where the choice has to
 * arrive in a request header. Mirroring the value into a cookie gives the
 * server that header without a round trip, and keeps localStorage as the
 * single source the switcher reads from.
 *
 * Renders nothing.
 */
const LocaleCookieSync: React.FC = () => {
    const { locale } = useLanguage();

    useEffect(() => {
        try {
            const value = `${LOCALE_STORAGE_KEY}=${locale}; path=/; max-age=31536000; samesite=lax`;
            if (!document.cookie.includes(`${LOCALE_STORAGE_KEY}=${locale}`)) {
                document.cookie = value;
            }
        } catch {
            // Cookies blocked - the UI still follows the in-memory locale,
            // only the server-rendered <html lang> stays at its default.
        }
    }, [locale]);

    return null;
};

export default LocaleCookieSync;
