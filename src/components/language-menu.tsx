'use client';

import { useEffect, type RefObject } from 'react';
import { storeLocaleChoice, useLanguage } from '@/src/context/languageContext';
import { locales } from '@/src/constants/locale-labels';
import { localePath } from '@/src/lib/i18n/locale-path';

/**
 * The 12 languages of the switcher, loaded when it is first opened. Each is a
 * real link to the same page in that language (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md):
 * the address changes and the server sends the page already translated.
 * Choosing saves the choice (localStorage and the `language` cookie), which the
 * middleware uses to send the visitor to their language once a session.
 */
export default function LanguageMenu({ anchor, onClose }: { anchor: RefObject<HTMLDivElement | null>; onClose: () => void }) {
    const { locale, t } = useLanguage();

    // Close on outside click / Escape so the menu does not trap focus.
    useEffect(() => {
        const handlePointer = (event: MouseEvent) => {
            if (anchor.current && !anchor.current.contains(event.target as Node)) onClose();
        };
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('mousedown', handlePointer);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handlePointer);
            document.removeEventListener('keydown', handleKey);
        };
    }, [anchor, onClose]);

    const { pathname, search, hash } = window.location;
    return (
        <div
            role="listbox"
            aria-label={t('nav.language')}
            className="scrollbar-thin absolute right-0 mt-2 w-48 max-h-80 overflow-y-auto overscroll-contain rounded-xl border border-border_detail bg-color_sec shadow-xl z-[60] p-1"
        >
            {locales.map((l) => {
                const isActive = l.code === locale;
                return (
                    <a
                        key={l.code}
                        href={localePath(`${pathname}${search}${hash}`, l.code)}
                        hrefLang={l.code}
                        lang={l.code}
                        role="option"
                        aria-selected={isActive}
                        onClick={(event) => {
                            storeLocaleChoice(l.code);
                            if (isActive) {
                                event.preventDefault();
                                onClose();
                            }
                        }}
                        className={`w-full min-h-11 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                            isActive
                                ? 'bg-color_hover text-color_text font-semibold'
                                : 'text-color_text_sec hover:bg-color_hover hover:text-color_text'
                        }`}
                    >
                        <span>{l.label}</span>
                        <span className="text-[10px] font-mono opacity-60">{l.short}</span>
                    </a>
                );
            })}
        </div>
    );
}
