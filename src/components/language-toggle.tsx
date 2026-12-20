'use client'

import React, { useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/src/context/languageContext';

// The list of 12 languages loads when the switcher is first opened, not with every page.
const LanguageMenu = dynamic(() => import('./language-menu'), { ssr: false });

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
 * Renders a compact pill in the navbar showing the active language's short
 * code. Clicking opens a menu (language-menu.tsx) of links to the same page
 * in every language: choosing one changes the address (doc 52).
 */
const LanguageToggle: React.FC = () => {
    const { locale, t } = useLanguage();
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const close = useCallback(() => setOpen(false), []);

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
                {/* The short code is the language code in capitals (src/constants/locales.ts). */}
                <span className="text-xs font-semibold tracking-wide">{locale.toUpperCase()}</span>
            </button>
            {open ? <LanguageMenu anchor={containerRef} onClose={close} /> : null}
        </div>
    );
};

export default LanguageToggle;
