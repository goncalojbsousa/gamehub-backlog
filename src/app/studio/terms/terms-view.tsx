'use client';

import Link from 'next/link';
import { LegalDoc } from '@/src/components/legal/legal-doc';
import { STUDIO_TERMS } from '@/src/components/legal/studio-terms';
import { useLanguage } from '@/src/context/languageContext';

export function StudioTermsView() {
    const { t, locale } = useLanguage();
    return (
        <div className="container mx-auto max-w-3xl px-4 py-6">
            <Link href="/studio" className="mb-3 inline-flex min-h-11 items-center text-sm text-color_text_sec hover:underline">
                ← {t('studio.title')}
            </Link>
            <LegalDoc text={STUDIO_TERMS[locale === 'vi' ? 'vi' : 'en']} />
        </div>
    );
}
