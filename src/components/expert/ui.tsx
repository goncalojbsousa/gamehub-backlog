'use client';

/** S4 · Small shared pieces of the expert workspace. */
import type { ReactNode } from 'react';
import type { TranslationKey } from '@/src/constants/translations';
import { ERROR_CODES } from '@/src/lib/expert/rules';

export const field = 'w-full rounded-lg border border-border_detail bg-color_main px-3 py-2 text-base text-color_text sm:text-sm';
export const btn = 'inline-flex min-h-11 items-center justify-center rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';
export const btnMain = 'inline-flex min-h-11 items-center justify-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50';
export const card = 'rounded-xl border border-border_detail bg-color_main p-4';

export async function call<T>(url: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
    try {
        const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) }, cache: 'no-store' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { ok: false, error: typeof data?.error === 'string' ? data.error : 'invalid' };
        return { ok: true, data: data as T };
    } catch {
        return { ok: false, error: 'network' };
    }
}

export const post = <T,>(url: string, body: unknown) => call<T>(url, { method: 'POST', body: JSON.stringify(body) });
export const patch = <T,>(url: string, body: unknown) => call<T>(url, { method: 'PATCH', body: JSON.stringify(body) });

/** The catalogue key of an API error code. */
export function errorKey(code: string): TranslationKey {
    return ((ERROR_CODES as readonly string[]).includes(code) ? `xp.err.${code}` : 'xp.err.invalid') as TranslationKey;
}

export function Pill({ tone, children }: { tone: 'ok' | 'bad' | 'wait' | 'info' | 'mute'; children: ReactNode }) {
    const tones = {
        ok: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        bad: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
        wait: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200',
        info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
        mute: 'bg-color_hover text-color_text_sec',
    } as const;
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Notice({ text, tone = 'bad' }: { text: string | null; tone?: 'bad' | 'ok' }) {
    if (!text) return null;
    return (
        <p role={tone === 'bad' ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${tone === 'bad' ? 'bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-200' : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'}`}>
            {text}
        </p>
    );
}

export const day = (iso: string | null, locale: string) => (iso ? new Date(iso).toLocaleDateString(locale === 'vi' ? 'vi-VN' : locale) : '');
