'use client';

/**
 * `/studio/submit` laid out like IGVN's submit page: the criteria on one side,
 * the form on the other. On phones the form (or the 3-step sign-in card) comes
 * first and the criteria follow, so a returning studio does not scroll past them.
 */

import { Suspense } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { Hero, Wrap } from '@/src/components/studio-ui';
import { useSubmitCopy } from './copy';
import { SubmitCriteria } from './criteria';
import { SubmitView } from './submit-view';

export function SubmitPage() {
    const { t } = useLanguage();
    const s = useSubmitCopy();
    return (
        <>
            <Hero back={{ href: '/studio', label: t('studio.title') }} title={s.subTitle} lead={s.subLead} size="md" overlap />
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
                    <div className="order-2 lg:order-1">
                        <SubmitCriteria />
                    </div>
                    <div className="order-1 min-w-0 lg:order-2">
                        <Suspense fallback={null}>
                            <SubmitView />
                        </Suspense>
                    </div>
                </div>
            </Wrap>
        </>
    );
}
