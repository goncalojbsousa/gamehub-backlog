'use client';

import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { locales } from '@/src/constants/locales';

/**
 * One quiet line when the language was guessed from the browser: many players
 * in Việt Nam use a phone set to English, so going back to Vietnamese is one
 * tap. Either button saves a choice, so the line never shows again.
 */
export default function LanguageAutoNoteBar() {
    const { locale, setLocale, t } = useLanguage();
    const [hidden, setHidden] = useState(false);
    if (hidden) return null;
    const label = locales.find((l) => l.code === locale)?.label ?? locale;
    return (
        <div
            role="status"
            data-corner-busy=""
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] start-3 z-40 flex max-w-[calc(100%-6.5rem)] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-border_detail bg-color_sec px-4 py-2 text-sm text-color_text shadow-lg sm:max-w-md phone-land:max-w-[calc(100%-16rem)] phone-land:py-0 phone-land:text-xs"
        >
            <span>{t('lang.auto.note', { lang: label })}</span>
            <button
                type="button"
                lang="vi"
                onClick={() => setLocale('vi')}
                className="min-h-11 font-semibold text-color_accent hover:underline"
            >
                Tiếng Việt
            </button>
            <button
                type="button"
                onClick={() => {
                    setHidden(true);
                    setLocale(locale);
                }}
                className="min-h-11 text-color_text_sec hover:underline"
            >
                {t('lang.auto.keep', { lang: label })}
            </button>
        </div>
    );
}
