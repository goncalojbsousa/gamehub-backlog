'use client'

import { useLanguage } from "@/src/context/languageContext";
import type { TranslationKey } from "@/src/constants/translations";

interface IgdbUnavailableProps {
  titleKey?: TranslationKey;
  textKey?: TranslationKey;
}

/**
 * "The catalogue could not be loaded" notice.
 *
 * Its own client component because the message comes from the translation
 * catalogue and `t()` lives in a client context: `igdb-shelves.tsx` runs on the
 * server, so it cannot read the language cookie through that hook. Keeping the
 * two lines here means the server component never has to know about locales.
 *
 * Search passes its own wording: there the arcade hits are still on screen, so
 * "the catalogue is unavailable" would be wrong.
 */
export default function IgdbUnavailable({
  titleKey = 'home.unavailableTitle',
  textKey = 'home.unavailableText',
}: IgdbUnavailableProps) {
  const { t } = useLanguage();

  return (
    <>
      <span className="font-semibold">{t(titleKey)}</span>
      <span className="mt-1 block text-color_text_sec">{t(textKey)}</span>
    </>
  );
}
