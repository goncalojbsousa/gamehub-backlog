'use client';

import { LegalDoc } from '@/src/components/legal/legal-doc';
import { STUDIO_TERMS } from '@/src/components/legal/studio-terms';
import { useLanguage } from '@/src/context/languageContext';
import { Hero, Wrap, ui } from '@/src/components/studio-ui';

export function StudioTermsView() {
    const { t, locale } = useLanguage();
    const text = STUDIO_TERMS[locale === 'vi' ? 'vi' : 'en'];
    return (
        <>
            <Hero back={{ href: '/studio', label: t('studio.title') }} title={text.title} lead={text.updated} size="md" overlap />
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                <div className={`${ui.card} mx-auto max-w-[820px] sm:p-10`}>
                    <LegalDoc text={text} titled={false} />
                </div>
            </Wrap>
        </>
    );
}
