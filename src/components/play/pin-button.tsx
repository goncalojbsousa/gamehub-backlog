'use client';

/**
 * B1 · "Ghim kỷ lục": pin this game's best score to the public profile
 * (3 at most). Shown to signed-in players only; the list is fetched once per
 * page and shared by every button.
 */

import { useEffect, useState } from 'react';
import { BsPin, BsPinFill } from 'react-icons/bs';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { PinnedRecord } from '@/src/lib/player/pins';
import type { ActiveIdentity } from '@/src/lib/player/types';

type Identity = ActiveIdentity;

let cache: { key: string; promise: Promise<PinnedRecord[]> } | null = null;
const listeners = new Set<(pins: PinnedRecord[]) => void>();

function loadPins(identity: Identity): Promise<PinnedRecord[]> {
    const key = identity.playerId;
    if (!cache || cache.key !== key) {
        cache = {
            key,
            promise: fetch('/api/player/pins', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
                .then(async (res) => (res.ok ? ((await res.json()) as { pins: PinnedRecord[] }).pins : []))
                .catch(() => []),
        };
    }
    return cache.promise;
}

function publish(identity: Identity, pins: PinnedRecord[]) {
    cache = { key: identity.playerId, promise: Promise.resolve(pins) };
    listeners.forEach((fn) => fn(pins));
}

export function PinButton({ gameSlug, className = '' }: { gameSlug: string; className?: string }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const account = identity?.kind === 'account' ? identity : null;
    const [pins, setPins] = useState<PinnedRecord[] | null>(null);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        if (!account) return;
        let alive = true;
        void loadPins(account).then((p) => alive && setPins(p));
        const fn = (p: PinnedRecord[]) => alive && setPins(p);
        listeners.add(fn);
        return () => {
            alive = false;
            listeners.delete(fn);
        };
    }, [account]);

    if (!account || pins === null) return null;
    const pinned = pins.some((p) => p.gameSlug === gameSlug);

    const toggle = async () => {
        setBusy(true);
        setNotice(null);
        try {
            const res = await fetch('/api/player/pins', {
                method: 'POST',
                headers: { ...authHeaders(account), 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ gameSlug, pinned: !pinned }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                publish(account, data.pins as PinnedRecord[]);
                setNotice(!pinned ? t('pin.done') : null);
                void player?.record({ kind: 'track', name: pinned ? 'pin_remove' : 'pin_add', props: { game: gameSlug } });
            } else {
                setNotice(data.code === 'pin.limit' ? t('pin.limit') : data.code === 'pin.no_record' ? t('pin.noRecord') : t('pin.error'));
            }
        } catch {
            setNotice(t('pin.error'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <span className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
            <button
                type="button"
                onClick={() => void toggle()}
                disabled={busy}
                aria-pressed={pinned}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border_detail px-3 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50"
            >
                {pinned ? <BsPinFill aria-hidden="true" /> : <BsPin aria-hidden="true" />}
                {pinned ? t('pin.remove') : t('pin.add')}
            </button>
            {notice ? (
                <span role="status" className="text-xs text-color_text_sec">
                    {notice}
                </span>
            ) : null}
        </span>
    );
}
