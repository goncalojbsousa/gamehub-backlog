'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/src/context/languageContext';

/** Title and search box; the shelves come from the server as children. */
export function PcView({ children }: { children: ReactNode }) {
    const { t } = useLanguage();
    const router = useRouter();
    const [term, setTerm] = useState('');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const q = term.trim();
        if (q) router.push(`/search?term=${encodeURIComponent(q)}`);
    };

    return (
        <div className="container mx-auto px-4 lg:px-8">
            <header className="mb-8 max-w-2xl">
                <h1 className="text-3xl font-bold text-color_text lg:text-4xl">{t('pc.title')}</h1>
                <p className="mt-2 text-color_text_sec">{t('pc.lead')}</p>
                <form onSubmit={submit} role="search" className="mt-4 flex gap-2">
                    <input
                        type="search"
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        placeholder={t('pc.searchPlaceholder')}
                        aria-label={t('pc.searchPlaceholder')}
                        className="min-w-0 flex-1 rounded-lg border border-border_detail bg-color_sec px-4 py-3 text-color_text placeholder:text-color_text_sec focus:outline-none focus:ring-2 focus:ring-color_accent"
                    />
                    <button
                        type="submit"
                        className="shrink-0 rounded-lg bg-color_reverse_sec px-5 py-3 font-medium text-color_main transition hover:bg-color_reverse"
                    >
                        {t('nav.search')}
                    </button>
                </form>
            </header>

            {children}
        </div>
    );
}
