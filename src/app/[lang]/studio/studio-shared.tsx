'use client';

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { SubmissionStatus } from '@/src/lib/studio/rules';
import { useStudioCopy } from './copy';
import { Icon, Pill, ui, type Tone } from '@/src/components/studio-ui';

export { api } from '../friends/friends-shared';
export const { card, input, primary, secondary } = ui;

export const STATUS_TONE: Record<SubmissionStatus, Tone> = {
    SUBMITTED: 'neutral',
    IN_QA: 'info',
    APPROVED: 'success',
    CHANGES: 'warn',
    WITHDRAWN: 'muted',
    REJECTED: 'danger',
};

export function StatusPill({ status }: { status: SubmissionStatus }) {
    const { t } = useLanguage();
    return <Pill tone={STATUS_TONE[status]}>{t(`studio.status.${status}` as TranslationKey)}</Pill>;
}

/**
 * Not signed in, or signed in without a known adult birth year. `next` comes back after either step
 * (N18: a `?join=` code survives the birth-year step on /me/time).
 */
export function StudioGate({ kind, next, onBand = false }: { kind: 'signin' | 'age'; next: string; onBand?: boolean }) {
    const { t } = useLanguage();
    return (
        <div className={onBand ? 'rounded-3xl bg-sui-raised p-6 ring-1 ring-sui-line sm:p-8' : `${ui.card} mx-auto max-w-xl`}>
            <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sui-accent text-sui-accent-ink">
                <Icon name={kind === 'signin' ? 'lock' : 'clock'} className="h-6 w-6" />
            </span>
            <p className={`mt-4 text-[17px] leading-relaxed ${onBand ? 'text-sui-ink' : 'text-color_text'}`}>{t(kind === 'signin' ? 'studio.signIn' : 'studio.ageOnly')}</p>
            <Link href={kind === 'signin' ? `/auth/sign-in?callbackUrl=${encodeURIComponent(next)}` : `/me/time?next=${encodeURIComponent(next)}`} className={`${onBand ? ui.accent : ui.primary} mt-5 w-full sm:w-auto`}>
                {t(kind === 'signin' ? 'nav.signIn' : 'studio.setBirthYear')}
            </Link>
        </div>
    );
}

const ERRORS: Record<string, TranslationKey> = {
    code: 'studio.err.code',
    limit: 'studio.err.limit',
    locked: 'studio.err.locked',
    withdraw_locked: 'studio.err.withdrawLocked',
    claim_locked: 'studio.err.claimLocked',
    Unauthorized: 'studio.err.session',
    Forbidden: 'studio.err.forbidden',
    'Not found': 'studio.err.missing',
    age: 'studio.ageOnly',
    'Invalid input': 'studio.err.input',
};

export function useStudioError() {
    const { t } = useLanguage();
    const c = useStudioCopy();
    return (code: unknown) =>
        code === 'waiting' ? c.errWaiting : code === 'check' ? c.errCheck : code === 'owner' ? c.errOwner : code === 'own_domain' ? c.errOwnDomain : t(ERRORS[String(code)] ?? 'studio.err.generic');
}
