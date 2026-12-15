'use client';

/**
 * Opt-in push reminder for the daily challenge (spec 04): off until the player
 * turns it on on this device. Shown only where Web Push works and the site has
 * VAPID keys. Under-18 accounts are never sent anything after 22:00 (server).
 */

import { useEffect, useId, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
    const pad = '='.repeat((4 - (base64url.length % 4)) % 4);
    const raw = atob((base64url + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
}

const supported = () =>
    typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Boolean(PUBLIC_KEY);

type State = 'hidden' | 'off' | 'on' | 'busy' | 'denied';

export function PushSwitch({ className = '' }: { className?: string }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [state, setState] = useState<State>('hidden');
    const [error, setError] = useState(false);
    const labelId = useId();

    useEffect(() => {
        if (!supported() || !identity || identity.ephemeral) return setState('hidden');
        if (Notification.permission === 'denied') return setState('denied');
        let alive = true;
        navigator.serviceWorker
            .getRegistration('/sw.js')
            .then((reg) => reg?.pushManager.getSubscription())
            .then((sub) => alive && setState(sub ? 'on' : 'off'))
            .catch(() => alive && setState('off'));
        return () => {
            alive = false;
        };
    }, [identity]);

    if (state === 'hidden' || !identity || identity.ephemeral) return null;

    async function turnOn() {
        if (!identity || identity.ephemeral) return;
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return setState(permission === 'denied' ? 'denied' : 'off');
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        await navigator.serviceWorker.ready;
        const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUBLIC_KEY) }));
        const res = await fetch('/api/push', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', ...authHeaders(identity) },
            body: JSON.stringify({ ...sub.toJSON(), locale }),
        });
        if (!res.ok) {
            await sub.unsubscribe().catch(() => undefined);
            throw new Error(String(res.status));
        }
        setState('on');
    }

    async function turnOff() {
        if (!identity || identity.ephemeral) return;
        const reg = await navigator.serviceWorker.getRegistration('/sw.js');
        const sub = await reg?.pushManager.getSubscription();
        if (sub) {
            await fetch('/api/push', {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json', ...authHeaders(identity) },
                body: JSON.stringify({ endpoint: sub.endpoint }),
            }).catch(() => undefined);
            await sub.unsubscribe().catch(() => undefined);
        }
        setState('off');
    }

    const toggle = () => {
        if (state !== 'on' && state !== 'off') return;
        const wasOn = state === 'on';
        setState('busy');
        setError(false);
        (wasOn ? turnOff() : turnOn()).catch(() => {
            setError(true);
            setState(wasOn ? 'on' : 'off');
        });
    };

    const on = state === 'on';
    return (
        <div className={`rounded-lg border border-border_detail bg-color_main p-4 ${className}`}>
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p id={labelId} className="text-sm font-semibold text-color_text">{t('push.label')}</p>
                    <p className="mt-1 text-xs text-color_text_sec">{t(state === 'denied' ? 'push.denied' : 'push.help')}</p>
                </div>
                <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-labelledby={labelId}
                    disabled={state === 'busy' || state === 'denied'}
                    onClick={toggle}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-50 ${
                        on ? 'bg-color_accent' : 'bg-gray-300'
                    }`}
                >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${on ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
            </div>
            {error && (
                <p role="alert" className="mt-2 text-xs text-red-600">
                    {t('push.error')}
                </p>
            )}
        </div>
    );
}
