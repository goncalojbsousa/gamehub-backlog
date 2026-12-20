import type { LocaleCode } from '@/src/constants/locales';
import type { Catalogue, TranslationKey } from '@/src/constants/i18n/vi';

/**
 * Browser stand-in for ssr-catalogue.ts (next.config.mjs): the browser never
 * holds a whole catalogue up front and writes nothing into the HTML.
 */
export function ssrCatalogue(_locale: LocaleCode): Catalogue | null {
    return null;
}

export const INSERTED = '__G9K_I18N__';

export function useUsedStrings(_locale: LocaleCode, _read: (key: TranslationKey) => string | undefined): ((key: string) => void) | null {
    return null;
}
