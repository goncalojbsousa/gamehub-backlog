/**
 * Language constants - the 12 locales offered by the language switcher.
 *
 * Codes follow the same set used by the reference site (giochi-playcombo):
 * vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it.
 *
 * Labels and `dir` are in locale-labels.ts.
 */
export type LocaleCode =
    | 'vi' | 'en' | 'zh' | 'es' | 'hi' | 'ar'
    | 'fr' | 'pt' | 'ru' | 'ja' | 'ko' | 'it';

/**
 * The 12 codes, in the switcher's order. Labels and text direction are in
 * locale-labels.ts: only the switcher and the server need them, so they stay
 * out of the code every page loads (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md).
 */
export const localeCodes: readonly LocaleCode[] = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

/** Right-to-left: Arabic is the only one. */
export const dirOf = (code: LocaleCode): 'ltr' | 'rtl' => (code === 'ar' ? 'rtl' : 'ltr');

export const defaultLocale: LocaleCode = 'vi';

/** Narrow an arbitrary string to a supported locale */
export const isLocaleCode = (value: unknown): value is LocaleCode =>
    typeof value === 'string' && (localeCodes as string[]).includes(value);

/** localStorage key, mirroring the `darkMode` convention used by the theme */
export const LOCALE_STORAGE_KEY = 'language';

/** Cookie holding the language the visitor picked themselves (the switcher). Read by the middleware. */
export const LOCALE_COOKIE = 'language';
/** Session cookie: the middleware already sent this visitor to their language once. */
export const LOCALE_REDIRECTED_COOKIE = 'language_redirected';
