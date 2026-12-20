/**
 * S12 · The "not started yet" label of an event. Counting calendar days gave
 * "Còn 1 ngày nữa bắt đầu" next to a live timer "Bắt đầu sau 10:33:22" (tester
 * report 17/12/2026). The label names the opening day instead, so it can never
 * disagree with the timer: "Mở ngày mai" or "Mở ngày 24/12".
 */

import type { TranslationKey } from '@/src/constants/translations';

type T = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** `today` and `start` are Vietnam days, YYYY-MM-DD. */
export function upcomingLabel(today: string, start: string, t: T, locale: string): string {
    const days = Math.round((Date.parse(`${start}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
    if (days <= 0) return t('event.phase.live');
    if (days === 1) return t('s12.event.opensTomorrow');
    let date = start;
    try {
        date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' }).format(new Date(`${start}T00:00:00Z`));
    } catch {
        /* keep the ISO day */
    }
    return t('s12.event.opensOn', { date });
}
