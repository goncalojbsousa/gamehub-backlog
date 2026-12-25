'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { NO_PAINT, type PaintBook } from '@/src/lib/chip-items/paint';
import { keepPaint, openPaint, readPaint, sendPaint } from '@/src/lib/chip-items/paint-store';
import type { ActiveIdentity } from '@/src/lib/player/types';

/** A player trying colours taps fast: one request when they pause, not one per tap. */
const SEND_AFTER_MS = 900;

/**
 * The player's colours: this device's at once, the account's as soon as it answers. `ready`: both are
 * in, so painting now starts from the newest copy. `change` shows, keeps and sends.
 */
export function useChipPaint(identity: ActiveIdentity | null): { paint: PaintBook; ready: boolean; change: (next: PaintBook) => void } {
    const [paint, setPaint] = useState<PaintBook>(NO_PAINT);
    const [ready, setReady] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    /** Sends what waits, if anything does. */
    const flush = useRef<((keepalive: boolean) => void) | null>(null);
    /** One write after the other, so the last tap is the one that stays. */
    const writing = useRef<Promise<void>>(Promise.resolve());

    useEffect(() => {
        setPaint(NO_PAINT);
        setReady(false);
        if (!identity) return;
        if (identity.ephemeral) {
            setReady(true); // no device store: the colours last as long as the page
            return;
        }
        let live = true;
        void readPaint(identity.playerId)
            .then((book) => live && setPaint(book))
            .then(() => openPaint(identity))
            .then((book) => live && setPaint(book))
            .catch(() => undefined)
            .finally(() => live && setReady(true));
        const leave = () => flush.current?.(true);
        window.addEventListener('pagehide', leave);
        return () => {
            live = false;
            window.removeEventListener('pagehide', leave);
            flush.current?.(false);
        };
    }, [identity]);

    const change = useCallback(
        (next: PaintBook) => {
            setPaint(next);
            if (!identity || identity.ephemeral) return;
            writing.current = writing.current.then(() => keepPaint(identity.playerId, next)).catch(() => undefined);
            if (identity.kind !== 'account') return;
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => flush.current?.(false), SEND_AFTER_MS);
            flush.current = (keepalive) => {
                if (timer.current) clearTimeout(timer.current);
                flush.current = null;
                void writing.current.then(() => sendPaint(identity, { keepalive }));
            };
        },
        [identity]
    );
    return { paint, ready, change };
}
