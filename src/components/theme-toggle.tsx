'use client'

import React from 'react';
import { useTheme } from '@/src/context/themeContext';
import { useLanguage } from '@/src/context/languageContext';
import { DarkModeIcon } from '@/src/components/svg/theme/dark-mode-icon';
import { LightModeIcon } from '@/src/components/svg/theme/light-mode-icon';

/**
 * ThemeToggle component - Switches between light and dark mode
 * Uses theme context to manage and persist theme state
 * Provides accessible button with appropriate icon and label
 * 
 * `withLabel`: a full-width row with the action spelled out, for the phone
 * menu (the bar has no room left for a 44px icon on a 375px screen).
 */
const ThemeToggle: React.FC<{ withLabel?: boolean; onDone?: () => void }> = ({ withLabel = false, onDone }) => {
    // Access theme state and toggle function from context
    const { darkMode, toggleDarkMode } = useTheme();
    const { t } = useLanguage();

    const label = darkMode ? t('theme.enableLight') : t('theme.enableDark');
    const icon = darkMode ? <DarkModeIcon className='fill-color_icons' /> : <LightModeIcon className='fill-color_icons' />;
    if (withLabel) {
        return (
            <button
                type="button"
                onClick={() => {
                    toggleDarkMode();
                    onDone?.();
                }}
                className="flex min-h-12 w-full items-center rounded-lg px-4 py-3 text-left font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
            >
                <span aria-hidden="true" className="mr-3 flex h-5 w-5 shrink-0 items-center justify-center [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
                {label}
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={toggleDarkMode}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-color_main text-color_text hover:bg-color_sec transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
            aria-label={label}
        >
            {icon}
        </button>
    );
};

export default ThemeToggle;