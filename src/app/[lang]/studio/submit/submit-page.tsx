'use client';

/**
 * `/studio/submit`, after IGVN's submit page: the tabs and the form (or the 3-step
 * sign-in card) first, then the two criteria cards side by side at the same height,
 * so the page stays balanced whether the form is long or short.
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
                <div className="grid gap-6">
                    <div className="min-w-0">
                        <Suspense fallback={null}>
                            <SubmitView />
                        </Suspense>
                    </div>
                    <SubmitCriteria />
                </div>
            </Wrap>
        </>
    );
}
