'use client';

/**
 * Web Push in the browser, shared by the daily reminder switch and the studio
 * inbox (doc 55). One browser subscription per device; the server keeps which
 * purposes it serves, and the browser's subscription is dropped only when the
 * last purpose is turned off.
 */
import type { PushPurpose } from './rules';

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
    const pad = '='.repeat((4 - (base64url.length % 4)) % 4);
    const raw = atob((base64url + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
}

export const pushSupported = () =>
    typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Boolean(PUBLIC_KEY);

async function currentSubscription(): Promise<PushSubscription | null> {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    return (await reg?.pushManager.getSubscription()) ?? null;
}

/** What this device receives now, according to the server; nothing when the browser has no subscription. */
export async function devicePurposes(headers: Record<string, string>): Promise<Record<PushPurpose, boolean>> {
    const sub = await currentSubscription();
    if (!sub) return { daily: false, studio: false };
    const res = await fetch(`/api/push?endpoint=${encodeURIComponent(sub.endpoint)}`, { credentials: 'same-origin', cache: 'no-store', headers });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as Record<PushPurpose, boolean>;
}

/** Asks permission if needed, subscribes the device and tells the server. 'denied' when the person said no. */
export async function turnPushOn(purpose: PushPurpose, headers: Record<string, string>, locale: string): Promise<'on' | 'denied' | 'off'> {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'off';
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    const sub = existing ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUBLIC_KEY) }));
    const res = await fetch('/api/push', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ ...sub.toJSON(), locale, purpose }),
    });
    if (!res.ok) {
        // Only undo a subscription made just now: an older one may serve the other purpose.
        if (!existing) await sub.unsubscribe().catch(() => undefined);
        throw new Error(String(res.status));
    }
    return 'on';
}

/** Turns one purpose off; the browser forgets the subscription when nothing is left. */
export async function turnPushOff(purpose: PushPurpose, headers: Record<string, string>): Promise<void> {
    const sub = await currentSubscription();
    if (!sub) return;
    const res = await fetch('/api/push', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ endpoint: sub.endpoint, purpose }),
    }).catch(() => null);
    const kept = res?.ok ? Boolean(((await res.json().catch(() => ({}))) as { kept?: boolean }).kept) : false;
    if (!kept) await sub.unsubscribe().catch(() => undefined);
}
