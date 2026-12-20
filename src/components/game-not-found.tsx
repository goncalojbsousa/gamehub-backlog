'use client'

import React from 'react';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import { PlayNow } from '@/src/components/home/play-now';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * GameNotFound component - 404 error page for games
 * Displays a user-friendly error message when a game cannot be found
 * Provides navigation back to the home page
 * 
 * @returns JSX element representing the game not found error page
 */
export default function GameNotFound({ suggestions = [], later = false }: {
    /** Instant-play games offered instead. */
    suggestions?: PlayComboGame[];
    /** The catalogue could not be asked: the game may well exist, so do not call it missing. */
    later?: boolean;
}) {
    const router = useRouter();
    const { t } = useLanguage();

    return (
        <div className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen flex flex-col justify-between">
            {/* Navigation bar */}
            <Navbar />
            
            {/* Main error content */}
            <main className='flex flex-col justify-center items-center flex-grow text-color_text'>
                {later ? (
                    <h1 className='mb-4 max-w-xl px-4 text-center text-lg'>{t('game.openLater')}</h1>
                ) : (
                    <>
                        <h1 className='text-3xl font-bold bg-color_error text-white dark:text-red-950 rounded p-2'>{t('errors.gameNotFoundTitle')}</h1>
                        <p className='text-lg mb-4 mt-2'>{t('errors.gameNotFoundText')}</p>
                    </>
                )}
                
                {/* Navigation button back to home */}
                <button 
                    className='px-4 py-2 bg-color_reverse_sec hover:bg-color_reverse text-color_main rounded-lg transition-colors'
                    onClick={() => router.push('/')}>
                    {t('error.home')}
                </button>

                <div className='container mx-auto mt-10 min-w-0 px-4 lg:px-8'>
                    <PlayNow games={suggestions} />
                </div>
            </main>
            
            {/* Footer */}
            <Footer />
        </div>
    );
}
