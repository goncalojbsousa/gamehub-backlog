'use client';

/**
 * A2 · The time left until an appointment, in days and hours (minutes in the last hour, never
 * seconds). Read once a minute from the device clock; it is only a reminder: whether someone
 * "was there" is decided by the server's clock, never by this one.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { timeLeft, unitsText } from '@/src/lib/astro/time-left';

const MINUTE = 60_000;

/** Now (ms), read as each minute starts and when the tab is shown again; null before mount. */
export function useNow(): number | null {
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        let id = 0;
        // As each clock minute starts, so every line on the page changes together.
        const read = () => {
            window.clearTimeout(id);
            const at = Date.now();
            setNow(at);
            id = window.setTimeout(read, MINUTE - (at % MINUTE));
        };
        const onShow = () => {
            if (document.visibilityState === 'visible') read();
        };
        read();
        document.addEventListener('visibilitychange', onShow);
        return () => {
            window.clearTimeout(id);
            document.removeEventListener('visibilitychange', onShow);
        };
    }, []);
    return now;
}

/** "Còn 3 ngày 4 giờ", "Còn 25 phút", "Đang diễn ra" within ±10 minutes, "Đã qua" after. */
export function Countdown({ at, className = '' }: { at: string; className?: string }) {
    const { t, locale } = useLanguage();
    const now = useNow();
    if (now === null) return <span className={className} aria-hidden>—</span>;
    const left = timeLeft(Date.parse(at) - now);
    if (left === 'live') return <span className={`font-bold text-emerald-600 dark:text-emerald-400 ${className}`}>{t('astro.live')}</span>;
    if (left === 'past') return <span className={`text-color_text_sec ${className}`}>{t('astro.past')}</span>;
    return <span className={className}>{t('astro.left', { time: unitsText(left, locale) })}</span>;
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

type When = { at: string; week?: { from: string; to: string } };

/** The week of a parade whose challenge is open ("15/02/2027 – 21/02/2027"), else null: its day is not told yet. */
export function weekText(e: When, locale: string): string | null {
    return e.week ? `${vnDayText(`${e.week.from}T05:00:00Z`, locale)} – ${vnDayText(`${e.week.to}T05:00:00Z`, locale)}` : null;
}

/** When an appointment is, as far as it may be told: its week, or its minute in Vietnam time. */
export const whenText = (e: When, locale: string): string => weekText(e, locale) ?? vnText(e.at, locale);
