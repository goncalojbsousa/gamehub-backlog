'use client'

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { locales, type LocaleCode } from '@/src/constants/locales';

/**
 * Globe icon used both in the trigger and as a visual anchor in the menu
 */
const GlobeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.4 3.8 5.4 3.8 9s-1.3 6.6-3.8 9M12 3c-2.5 2.4-3.8 5.4-3.8 9s1.3 6.6 3.8 9" />
    </svg>
);

/**
 * LanguageToggle - Switches the UI between the 12 supported languages
 *
 * Renders a compact pill in the navbar showing the active language's short code.
 * Clicking opens a dropdown listing every locale in its own script. Closes on
 * outside click or Escape, and supports keyboard selection via buttons.
 */
const LanguageToggle: React.FC = () => {
    const { locale, setLocale, t } = useLanguage();
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const active = locales.find((l) => l.code === locale) ?? locales[0];

    // Close on outside click / Escape so the dropdown does not trap focus
    useEffect(() => {
        if (!open) return;

        const handlePointer = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', handlePointer);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handlePointer);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    const handleSelect = (code: LocaleCode) => {
        setLocale(code);
        setOpen(false);
    };

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={t('nav.languageChange')}
                title={t('nav.language')}
                className="flex min-h-11 items-center gap-1.5 px-2.5 py-2 rounded-full bg-color_main text-color_text hover:bg-color_sec transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-color_accent"
            >
                <GlobeIcon className="w-4 h-4" />
                <span className="text-xs font-semibold tracking-wide">{active.short}</span>
            </button>

            {open && (
                <div
                    role="listbox"
                    aria-label={t('nav.language')}
                    className="scrollbar-thin absolute right-0 mt-2 w-48 max-h-80 overflow-y-auto overscroll-contain rounded-xl border border-border_detail bg-color_sec shadow-xl z-[60] p-1"
                >
                    {locales.map((l) => {
                        const isActive = l.code === locale;
                        return (
                            <button
                                key={l.code}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onClick={() => handleSelect(l.code)}
                                className={`w-full min-h-11 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                                    isActive
                                        ? 'bg-color_hover text-color_text font-semibold'
                                        : 'text-color_text_sec hover:bg-color_hover hover:text-color_text'
                                }`}
                            >
                                <span>{l.label}</span>
                                <span className="text-[10px] font-mono opacity-60">{l.short}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default LanguageToggle;
