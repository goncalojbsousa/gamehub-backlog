'use client'

import { useLanguage } from "@/src/context/languageContext";

/**
 * "The catalogue could not be loaded" notice.
 *
 * Its own client component because the message comes from the translation
 * catalogue and `t()` lives in a client context: `igdb-shelves.tsx` runs on the
 * server, so it cannot read the language cookie through that hook. Keeping the
 * two lines here means the server component never has to know about locales.
 */
export default function IgdbUnavailable() {
  const { t } = useLanguage();

  return (
    <>
      <span className="font-semibold">{t('home.unavailableTitle')}</span>
      <span className="mt-1 block text-color_text_sec">{t('home.unavailableText')}</span>
    </>
  );
}
