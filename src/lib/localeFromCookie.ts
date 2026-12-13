import { cookies } from 'next/headers';
import {
    defaultLocale,
    isLocaleCode,
    LOCALE_STORAGE_KEY,
    type LocaleCode,
} from '@/src/constants/locales';

/**
 * Read the active locale from the `language` cookie.
 *
 * Exists for server components - page metadata, `<html lang>`, and
 * not-found messages are rendered on the server, where localStorage is not
 * reachable. `LocaleCookieSync` mirrors the switcher's choice into that cookie
 * on the client, so by the second visit the server already knows the language.
 *
 * Always resolves: a missing cookie, an unsupported value, or a call outside a
 * request scope all fall back to the default locale rather than throwing.
 */
export async function localeFromCookie(): Promise<LocaleCode> {
    try {
        const stored = (await cookies()).get(LOCALE_STORAGE_KEY)?.value;
        return isLocaleCode(stored) ? stored : defaultLocale;
    } catch {
        return defaultLocale;
    }
}
