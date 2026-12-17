'use client';

/**
 * A2 · The countdown of an appointment. Ticks once a second from the device clock; it is only a
 * reminder: whether someone "was there" is decided by the server's clock, never by this one.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

export function useNow(everyMs = 1000): number | null {
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        setNow(Date.now());
        const id = window.setInterval(() => setNow(Date.now()), everyMs);
        return () => window.clearInterval(id);
    }, [everyMs]);
    return now;
}

export function splitMs(ms: number): { d: number; h: number; m: number; s: number } {
    const t = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}

/** "12 ngày 03:04:05", "Đang diễn ra" within ±10 minutes, "Đã qua" after. */
export function Countdown({ at, className = '' }: { at: string; className?: string }) {
    const { t } = useLanguage();
    const now = useNow();
    if (now === null) return <span className={`tabular-nums ${className}`} aria-hidden>—</span>;
    const left = Date.parse(at) - now;
    if (Math.abs(left) <= 10 * 60_000) return <span className={`font-bold text-emerald-600 dark:text-emerald-400 ${className}`}>{t('astro.live')}</span>;
    if (left < 0) return <span className={`text-color_text_sec ${className}`}>{t('astro.past')}</span>;
    const { d, h, m, s } = splitMs(left);
    const p = (n: number) => String(n).padStart(2, '0');
    return (
        <span className={`tabular-nums ${className}`} role="timer" aria-live="off">
            {d > 0 ? `${t('astro.days', { n: d })} ` : ''}
            {p(h)}:{p(m)}:{p(s)}
        </span>
    );
}

/** "19/02/2027 22:42" in Vietnam time, whatever the device's zone. */
export function vnText(at: string, locale: string): string {
    try {
        return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(at));
    } catch {
        return new Date(Date.parse(at) + 7 * 3_600_000).toISOString().slice(0, 16).replace('T', ' ');
    }
}

/** "19/02/2027", the Vietnam day of an instant. */
export function vnDayText(at: string, locale: string): string {
    try {
        return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(at));
    } catch {
        return new Date(Date.parse(at) + 7 * 3_600_000).toISOString().slice(0, 10);
    }
}
