/**
 * Push reminders (spec 04): pure rules shared by the API, the cron and tests.
 * Opt-in only; one reminder a day at 19:00 Vietnam time for the daily
 * challenge; never to an under-18 account between 22:00 and 06:00.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { isLocaleCode } from '@/src/constants/locales';

export const REMIND_HOUR_VN = 19;
export const MAX_SUBSCRIPTIONS_PER_PLAYER = 5;
/**
 * What a device receives (doc 55): the daily reminder, "có cập nhật" for the
 * studios of a signed-in member, or both. Each is turned on and off on its own;
 * the browser's subscription is dropped only when neither is left.
 */
export const PUSH_PURPOSES = ['daily', 'studio'] as const;
export type PushPurpose = (typeof PUSH_PURPOSES)[number];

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
        purpose: z.enum(PUSH_PURPOSES).optional(),
    })
    .strip();

export const unsubscribeSchema = z.object({ endpoint: z.string().max(1000), purpose: z.enum(PUSH_PURPOSES).optional() }).strip();

/** Vietnam wall-clock hour (UTC+7, no DST). */
export function vnHour(now: Date = new Date()): number {
    return (now.getUTCHours() + 7) % 24;
}

/** Under-18 accounts get nothing between 22:00 and 06:00 Vietnam time. */
export function mayRemind(minor: boolean, now: Date = new Date()): boolean {
    const h = vnHour(now);
    return !(minor && (h >= 22 || h < 6));
}

/** Seconds left until 22:00 Vietnam time: how long a reminder to an under-18 account may wait for an offline phone. */
export function secondsToQuiet(now: Date = new Date()): number {
    const s = ((now.getUTCHours() + 7) % 24) * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
    return Math.max(0, 22 * 3600 - s);
}

/** Web Push status codes that mean the subscription is gone for good. */
export function isGone(statusCode: number | undefined): boolean {
    return statusCode === 404 || statusCode === 410;
}
