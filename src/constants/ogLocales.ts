import type { LocaleCode } from './locales';

/**
 * Open Graph locale tags for the 12 supported languages.
 *
 * Instagram/Facebook/Slack/Discord validate `og:locale` against a fixed list of
 * `language_TERRITORY` tags, so a bare `pt` is ignored and the card falls back
 * to the page's default language. These are the region-qualified forms:
 * `pt_BR` because the game data and the original author are Brazilian, and
 * `zh_CN`/`hi_IN` because the two scripts we ship are the mainland/Devanagari
 * conventions rather than the traditional/other variants.
 */
export const OG_LOCALES: Record<LocaleCode, string> = {
    vi: 'vi_VN',
    en: 'en_US',
    zh: 'zh_CN',
    es: 'es_ES',
    hi: 'hi_IN',
    ar: 'ar_AR',
    fr: 'fr_FR',
    pt: 'pt_BR',
    ru: 'ru_RU',
    ja: 'ja_JP',
    ko: 'ko_KR',
    it: 'it_IT',
};
