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
import { devicePurposes, pushSupported, turnPushOff, turnPushOn } from '@/src/lib/push/client';

type State = 'hidden' | 'off' | 'on' | 'busy' | 'denied';

export function PushSwitch({ className = '' }: { className?: string }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [state, setState] = useState<State>('hidden');
    const [error, setError] = useState(false);
    const labelId = useId();

    useEffect(() => {
        if (!pushSupported() || !identity || identity.ephemeral) return setState('hidden');
        if (Notification.permission === 'denied') return setState('denied');
        let alive = true;
        // The device may be subscribed for studio updates only (doc 55): ask the server what it receives.
        devicePurposes(authHeaders(identity))
            .then((p) => alive && setState(p.daily ? 'on' : 'off'))
            .catch(() => alive && setState('off'));
        return () => {
            alive = false;
        };
    }, [identity]);

    if (state === 'hidden' || !identity || identity.ephemeral) return null;

    async function turnOn() {
        if (!identity || identity.ephemeral) return;
        setState(await turnPushOn('daily', authHeaders(identity), locale));
    }

    async function turnOff() {
        if (!identity || identity.ephemeral) return;
        await turnPushOff('daily', authHeaders(identity));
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
