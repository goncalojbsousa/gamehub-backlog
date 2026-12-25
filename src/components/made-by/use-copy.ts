import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy } from '@/src/lib/i18n/use-page-copy';
import { MADE_BY_COPY, type MadeByCopy } from './copy';

/** Client side of ./copy. */
export function useMadeByCopy(): MadeByCopy {
    return usePageCopy(useLanguage().locale, MADE_BY_COPY.vi, MADE_BY_COPY.en, MADE_BY_COPY.loaders);
}
