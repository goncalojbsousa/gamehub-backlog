import { isLocaleCode, type LocaleCode } from '@/src/constants/locales';

/** Crawlers and test browsers: never guessed for, never redirected (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md). */
const NO_GUESS_AGENT = /bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit/i;

export const isBotAgent = (userAgent: string): boolean => NO_GUESS_AGENT.test(userAgent);

/**
 * The language to show a first-time visitor who has never picked one, from the
 * browser's preferred languages (owner, 18/12/2026). Vietnamese anywhere in the
 * list wins over what follows it; a list without a supported language, or a
 * crawler, gives null (keep the default).
 */
export function browserLocale(languages: readonly string[], userAgent = ''): LocaleCode | null {
    if (isBotAgent(userAgent)) return null;
    for (const tag of languages) {
        const code = tag.toLowerCase().split('-')[0];
        if (isLocaleCode(code)) return code;
    }
    return null;
}
