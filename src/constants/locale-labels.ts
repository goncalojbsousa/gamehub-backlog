import type { LocaleCode } from './locales';

/** Names and text direction of the 12 languages (src/constants/locales.ts has the codes). */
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
