'use client';

/**
 * G1 · A build in the Game9K frame, for its trial: the same sandbox as /play
 * (src/lib/player/sandbox.ts), a phone-sized frame for portrait games and a
 * wide one for landscape. Loaded only when someone presses "play".
 */
import { useMemo } from 'react';
import { frameSandbox } from '@/src/lib/player/sandbox';

export function BuildFrame({ url, title, orientation }: { url: string; title: string; orientation: string }) {
    const sandbox = useMemo(() => frameSandbox(url, typeof window === 'undefined' ? '' : window.location.origin, false), [url]);
    const box = orientation === 'LANDSCAPE' ? 'aspect-video w-full' : 'mx-auto aspect-[9/16] w-full max-w-[390px] max-h-[80vh]';
    return (
        <div className={`${box} overflow-hidden rounded-xl border border-border_detail bg-black`}>
            <iframe
                src={url}
                title={title}
                sandbox={sandbox.sandbox}
                allow="autoplay; fullscreen; gamepad"
                allowFullScreen
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full border-0"
            />
        </div>
    );
}
