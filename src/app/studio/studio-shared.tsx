'use client';

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { SubmissionStatus } from '@/src/lib/studio/rules';
import { useStudioCopy } from './copy';
import { card, primary } from '../friends/friends-shared';

export { api, card, input, primary, secondary } from '../friends/friends-shared';

export const STATUS_STYLE: Record<SubmissionStatus, string> = {
    SUBMITTED: 'bg-color_hover text-color_text',
    IN_QA: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    APPROVED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    CHANGES: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    WITHDRAWN: 'bg-color_hover text-color_text_sec',
    REJECTED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
};

export function StatusPill({ status }: { status: SubmissionStatus }) {
    const { t } = useLanguage();
    return (
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>
            {t(`studio.status.${status}` as TranslationKey)}
        </span>
    );
}

/** Not signed in, or signed in without a known adult birth year. */
export function StudioGate({ kind, next }: { kind: 'signin' | 'age'; next: string }) {
    const { t } = useLanguage();
    return (
        <div className={`${card} mt-6 text-center`}>
            <p className="text-color_text">{t(kind === 'signin' ? 'studio.signIn' : 'studio.ageOnly')}</p>
            <Link
                href={kind === 'signin' ? `/auth/sign-in?callbackUrl=${encodeURIComponent(next)}` : '/me/time'}
                className={`${primary} mt-4 inline-block`}
            >
                {t(kind === 'signin' ? 'nav.signIn' : 'studio.setBirthYear')}
            </Link>
        </div>
    );
}

const ERRORS: Record<string, TranslationKey> = {
    code: 'studio.err.code',
    limit: 'studio.err.limit',
    locked: 'studio.err.locked',
    age: 'studio.ageOnly',
    'Invalid input': 'studio.err.input',
};

export function useStudioError() {
    const { t } = useLanguage();
    const c = useStudioCopy();
    return (code: unknown) =>
        code === 'waiting' ? c.errWaiting : code === 'check' ? c.errCheck : code === 'owner' ? c.errOwner : code === 'own_domain' ? c.errOwnDomain : t(ERRORS[String(code)] ?? 'studio.err.generic');
}
