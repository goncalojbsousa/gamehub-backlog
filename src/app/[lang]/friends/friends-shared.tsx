'use client';

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { GroupKind } from '@/src/lib/friends/rules';

/** Friends and family share the same groups; each has its own menu and address. */
export const BASE: Record<GroupKind, '/friends' | '/family'> = { FRIENDS: '/friends', FAMILY: '/family' };
export const TITLE: Record<GroupKind, TranslationKey> = { FRIENDS: 'friends.title', FAMILY: 'family.title' };

export const card = 'rounded-lg border border-border_detail bg-color_sec p-4';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
export const input = `w-full min-h-11 rounded-lg border border-border_detail bg-color_main px-3 py-2 text-base text-color_text placeholder:text-color_text_sec ${focus}`;
/** Both buttons are 44px tall and look the same when they cannot be pressed yet, so a disabled one never reads as a different kind of button. */
export const primary = `inline-flex min-h-11 items-center justify-center rounded-lg bg-color_accent px-4 py-2 text-sm font-semibold text-white dark:text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;
export const secondary = `inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail px-4 py-2 text-sm font-medium text-color_text hover:bg-color_hover disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;

const ERRORS: Record<string, TranslationKey> = {
    'friends.too_many_groups': 'friends.err.tooMany',
    'friends.full': 'friends.err.full',
    'friends.invite_invalid': 'friends.err.invite',
    'friends.name_required': 'friends.err.name',
    'friends.not_member': 'friends.err.notMember',
    'friends.slow_down': 'friends.err.slow',
    // S1 · planet settings
    'friends.forbidden': 's1.err.forbidden',
    'friends.theme_locked': 's1.err.themeLocked',
    'friends.family_no_map': 's1.err.forbidden',
    'friends.deputies_full': 's1.err.deputiesFull',
    'friends.move_closed': 's1.err.moveClosed',
    'friends.planet_busy': 's1.err.busy',
};

/** Turn an API error code into a sentence. */
export function useFriendsError() {
    const { t } = useLanguage();
    return (code: unknown) => t(ERRORS[String(code)] ?? 'friends.err.generic');
}

export async function api<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T & { code?: string } }> {
    const res = await fetch(url, {
        ...init,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
}

export function SignInNeeded({ next, family = false }: { next: string; family?: boolean }) {
    const { t } = useLanguage();
    return (
        <div className={`${card} mt-6 text-center`}>
            <p className="text-color_text">{t(family ? 'family.signInText' : 'friends.signInText')}</p>
            <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(next)}`} className={`${primary} mt-4 inline-block`}>
                {t('nav.signIn')}
            </Link>
            {/* No dead end for guests: playing never needs an account. */}
            <Link href="/play" className="mt-3 flex min-h-11 items-center justify-center text-sm font-medium text-color_accent hover:underline">
                {t('daily.meanwhile')}
            </Link>
        </div>
    );
}
