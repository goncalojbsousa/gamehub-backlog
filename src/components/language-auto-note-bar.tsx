'use client';

import { useEffect, useState } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';
import { storeLocaleChoice } from '@/src/context/languageContext';
import { dirOf, isLocaleCode, LOCALE_COOKIE, LOCALE_STORAGE_KEY, type LocaleCode } from '@/src/constants/locales';
import { browserLocale } from '@/src/lib/i18n/browser-locale';
import { localePath } from '@/src/lib/i18n/locale-path';

/** "See this page in <language>", written in that language: the visitor may not read Vietnamese. */
const OPEN_IN: Record<Exclude<LocaleCode, 'vi'>, string> = {
    en: 'View in English',
    zh: '查看中文版',
    es: 'Ver en español',
    hi: 'हिन्दी में देखें',
    ar: 'عرض بالعربية',
    fr: 'Voir en français',
    pt: 'Ver em português',
    ru: 'Открыть на русском',
    ja: '日本語で見る',
    ko: '한국어로 보기',
    it: 'Vedi in italiano',
};

/**
 * One quiet line on a Vietnamese page when the browser asks for another
 * language: a link to the same page in it, and "Tiếng Việt" to stay. Either
 * one saves a choice, so the line never shows again.
 */
export default function LanguageAutoNoteBar({ onDone }: { onDone: () => void }) {
    const pathname = usePathname() ?? '/';
    const [guess, setGuess] = useState<LocaleCode | null>(null);
    useEffect(() => {
        let chosen: string | null = null;
        try {
            chosen = localStorage.getItem(LOCALE_STORAGE_KEY);
            // Until 20/12/2026 the `language` cookie also followed a language
            // guessed from the browser. With no choice behind it, it is removed,
            // so a guess never causes the middleware's redirect (P11).
            if (!isLocaleCode(chosen) && new RegExp(`(?:^|; )${LOCALE_COOKIE}=`).test(document.cookie)) {
                document.cookie = `${LOCALE_COOKIE}=; path=/; max-age=0; samesite=lax`;
            }
        } catch {
            // storage or cookies blocked: still offer the hint
        }
        const found = isLocaleCode(chosen) ? null : browserLocale(navigator.languages?.length ? navigator.languages : [navigator.language], navigator.userAgent);
        if (found && found !== 'vi') setGuess(found);
        else onDone();
    }, [onDone]);
    if (!guess || guess === 'vi') return null;
    return (
        <div
            role="status"
            data-corner-busy=""
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] start-3 z-40 flex max-w-[calc(100%-6.5rem)] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-border_detail bg-color_sec px-4 py-2 text-sm text-color_text shadow-lg sm:max-w-md phone-land:max-w-[calc(100%-16rem)] phone-land:py-0 phone-land:text-xs"
        >
            <a
                href={localePath(pathname, guess)}
                lang={guess}
                dir={dirOf(guess)}
                hrefLang={guess}
                // A real link: the address changes and the server sends the page in that language.
                onClick={() => storeLocaleChoice(guess)}
                className="inline-flex min-h-11 items-center font-semibold text-color_accent hover:underline"
            >
                {OPEN_IN[guess]}
            </a>
            <button
                type="button"
                lang="vi"
                onClick={() => {
                    storeLocaleChoice('vi');
                    onDone();
                }}
                className="min-h-11 text-color_text_sec hover:underline"
            >
                Tiếng Việt
            </button>
        </div>
    );
}
