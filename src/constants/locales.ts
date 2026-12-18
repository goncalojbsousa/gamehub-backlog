/**
 * Language constants - the 12 locales offered by the language switcher.
 *
 * Codes follow the same set used by the reference site (giochi-playcombo):
 * vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it.
 *
 * `dir` drives document direction - Arabic is the only RTL locale here.
 */
export type LocaleCode =
    | 'vi' | 'en' | 'zh' | 'es' | 'hi' | 'ar'
    | 'fr' | 'pt' | 'ru' | 'ja' | 'ko' | 'it';

export interface LocaleMeta {
    code: LocaleCode;
    /** Name shown inside the switcher, written in that language */
    label: string;
    /** Short code shown next to the icon in the navbar */
    short: string;
    dir: 'ltr' | 'rtl';
}

export const locales: LocaleMeta[] = [
    { code: 'vi', label: 'Tiếng Việt', short: 'VI', dir: 'ltr' },
    { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
    { code: 'zh', label: '中文', short: 'ZH', dir: 'ltr' },
    { code: 'es', label: 'Español', short: 'ES', dir: 'ltr' },
    { code: 'hi', label: 'हिन्दी', short: 'HI', dir: 'ltr' },
    { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
    { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr' },
    { code: 'pt', label: 'Português', short: 'PT', dir: 'ltr' },
    { code: 'ru', label: 'Русский', short: 'RU', dir: 'ltr' },
    { code: 'ja', label: '日本語', short: 'JA', dir: 'ltr' },
    { code: 'ko', label: '한국어', short: 'KO', dir: 'ltr' },
    { code: 'it', label: 'Italiano', short: 'IT', dir: 'ltr' },
];

export const defaultLocale: LocaleCode = 'vi';

export const localeCodes = locales.map((l) => l.code);

/** Narrow an arbitrary string to a supported locale */
export const isLocaleCode = (value: unknown): value is LocaleCode =>
    typeof value === 'string' && (localeCodes as string[]).includes(value);

/** localStorage key, mirroring the `darkMode` convention used by the theme */
export const LOCALE_STORAGE_KEY = 'language';

/** Crawlers and test browsers keep the default language: search engines index one version. */
const NO_GUESS_AGENT = /bot|crawl|spider|slurp|lighthouse|headless/i;

/**
 * The language to show a first-time visitor who has never picked one, from the
 * browser's preferred languages (owner, 18/12/2026). Vietnamese anywhere in the
 * list wins over what follows it; a list without a supported language, or a
 * crawler, gives null (keep the default).
 */
export function browserLocale(languages: readonly string[], userAgent = ''): LocaleCode | null {
    if (NO_GUESS_AGENT.test(userAgent)) return null;
    for (const tag of languages) {
        const code = tag.toLowerCase().split('-')[0];
        if (isLocaleCode(code)) return code;
    }
    return null;
}
