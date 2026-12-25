'use client';

/** S2 · small pieces shared by the 9K map (N9) and the visit page (N10). */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';

export const card = 'rounded-2xl border border-border_detail bg-color_sec p-4';
export const primary = 'inline-flex min-h-11 items-center justify-center rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60';
export const secondary = 'inline-flex min-h-11 items-center justify-center rounded-full border border-border_detail px-5 text-sm font-semibold text-color_text hover:bg-color_hover disabled:opacity-60';

export async function api<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T & { code?: string } }> {
    try {
        const res = await fetch(url, {
            ...init,
            credentials: 'same-origin',
            cache: 'no-store',
            headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
        });
        const data = await res.json().catch(() => ({}));
        return { ok: res.ok, status: res.status, data };
    } catch {
        return { ok: false, status: 0, data: {} as T & { code?: string } };
    }
}

const ERRORS: Record<string, TranslationKey> = {
    'universe.heart_limit': 'universe.err.heartLimit',
    'universe.heart_twice': 'universe.err.heartTwice',
    'universe.heart_own': 'universe.err.heartOwn',
    'universe.not_found': 'universe.notFound',
    'universe.unavailable': 'universe.unavailable',
};

export function useUniverseError() {
    const { t } = useLanguage();
    return (code: unknown) => t(ERRORS[String(code)] ?? 'universe.err.generic');
}

/** Signed out, a missing planet or a map that is not ready: always a way back to the games. */
export function UniverseNotice({ text, signIn, next, retry }: { text: string; signIn?: boolean; next?: string; retry?: () => void }) {
    const { t } = useLanguage();
    return (
        <div className={`${card} mt-6 text-center`}>
            <p className="text-color_text">{text}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
                {signIn ? (
                    <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(next ?? '/universe')}`} className={primary}>
                        {t('nav.signIn')}
                    </Link>
                ) : null}
                {retry ? (
                    <button type="button" onClick={retry} className={primary}>
                        {t('universe.retry')}
                    </button>
                ) : null}
                <Link href="/play" className={secondary}>
                    {t('universe.play')}
                </Link>
            </div>
        </div>
    );
}
