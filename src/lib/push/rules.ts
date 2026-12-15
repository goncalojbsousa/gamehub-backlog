/**
 * Push reminders (spec 04): pure rules shared by the API, the cron and tests.
 * Opt-in only; one reminder a day at 19:00 Vietnam time for the daily
 * challenge; never to an under-18 account between 22:00 and 06:00.
 */
import { z } from 'zod';
import { isLocaleCode } from '@/src/constants/locales';

export const REMIND_HOUR_VN = 19;
export const MAX_SUBSCRIPTIONS_PER_PLAYER = 5;
/** Failed deliveries in a row before a subscription is dropped. */
export const MAX_FAILURES = 5;

const b64url = (max: number) => z.string().min(8).max(max).regex(/^[A-Za-z0-9_-]+=*$/);

export const subscribeSchema = z
    .object({
        endpoint: z
            .string()
            .max(1000)
            .refine((v) => {
                try {
                    return new URL(v).protocol === 'https:';
                } catch {
                    return false;
                }
            }),
        keys: z.object({ p256dh: b64url(200), auth: b64url(100) }),
        locale: z.string().refine(isLocaleCode).optional(),
    })
    .strip();

export const unsubscribeSchema = z.object({ endpoint: z.string().max(1000) }).strip();

/** Vietnam wall-clock hour (UTC+7, no DST). */
export function vnHour(now: Date = new Date()): number {
    return (now.getUTCHours() + 7) % 24;
}

/** Under-18 accounts get nothing between 22:00 and 06:00 Vietnam time. */
export function mayRemind(minor: boolean, now: Date = new Date()): boolean {
    const h = vnHour(now);
    return !(minor && (h >= 22 || h < 6));
}

/** Web Push status codes that mean the subscription is gone for good. */
export function isGone(statusCode: number | undefined): boolean {
    return statusCode === 404 || statusCode === 410;
}
