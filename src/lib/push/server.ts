/** Push reminders: server side (web-push, VAPID from the environment). */
import webpush from 'web-push';

export interface VapidConfig {
    publicKey: string;
    privateKey: string;
    subject: string;
}

/** The VAPID keys, or null when the feature is not configured (then nothing is sent and the toggle hides). */
export function vapid(): VapidConfig | null {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT || 'mailto:admin@game9k.com';
    if (!publicKey || !privateKey) return null;
    return { publicKey, privateKey, subject };
}

export interface PushTarget {
    endpoint: string;
    p256dh: string;
    auth: string;
}

export interface PushPayload {
    title: string;
    body: string;
    url: string;
    tag: string;
}

/** How long the push service may keep a notification for a device that is offline. */
export const PUSH_TTL_S = 4 * 3600;
/** A push service that does not answer counts as a failed delivery, and does not hold up everyone after it. */
export const PUSH_TIMEOUT_MS = 8_000;

/** Sends one notification; resolves to the push service status code (201 on success). */
export async function sendPush(config: VapidConfig, target: PushTarget, payload: PushPayload, ttl = PUSH_TTL_S): Promise<number> {
    try {
        const res = await webpush.sendNotification(
            { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
            JSON.stringify(payload),
            { vapidDetails: config, TTL: ttl, timeout: PUSH_TIMEOUT_MS, urgency: 'normal', topic: payload.tag },
        );
        return res.statusCode;
    } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        return typeof status === 'number' ? status : 0;
    }
}
