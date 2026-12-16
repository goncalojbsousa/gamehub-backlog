'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';

interface ErrorProps {
    error: Error;
    reset: () => void;
}


export default function Error({ error, reset }: ErrorProps) {
    const router = useRouter();
    const { t } = useLanguage();

    return (
        <div className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen flex flex-col justify-between">
            <Navbar />
            <main className='flex flex-col justify-center items-center flex-grow text-color_text'>
                <h1 className='text-3xl font-bold bg-color_error text-white dark:text-red-950 rounded p-2'>{t('error.title')}</h1>
                <p className='text-lg mb-4 mt-2'>
                    {t('error.text', { name: error.name })}
                </p>
                <div className='flex space-x-4 justify-center itens-center'>
                    <button
                        onClick={reset}
                        className='px-4 py-2 bg-color_reverse_sec hover:bg-color_reverse text-color_main rounded-lg transition-colors'>
                        {t('error.retry')}
                    </button>
                    <p className='text-color_text_sec'>{t('error.or')}</p>
                    <button
                        className='px-4 py-2 bg-color_reverse_sec hover:bg-color_reverse text-color_main rounded-lg transition-colors'
                        onClick={() => router.push('/')}>
                        {t('error.home')}
                    </button>
                </div>
            </main>
            <Footer />
        </div>
    );
}