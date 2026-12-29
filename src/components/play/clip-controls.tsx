'use client';

import { useEffect, useState } from 'react';

/** What public/g/clip.js offers on the game's window. The labels come from the game, so both places read the same. */
interface Clip {
    state: () => { on: boolean; file: File | null; link: string; toggleLabel: string; saveLabel: string };
    toggle: () => void;
    save: () => void;
}

const BUTTON =
    'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text disabled:cursor-not-allowed disabled:opacity-50';

/** The game's frame on /play/[id]. */
function frame(): HTMLIFrameElement | null {
    return document.querySelector<HTMLIFrameElement>('[data-testid="game-stage"] iframe');
}

function recorder(): Clip | null {
    try {
        return (frame()?.contentWindow as (Window & { G9KClip?: Clip }) | null | undefined)?.G9KClip ?? null;
    } catch {
        return null; // another origin
    }
}

/**
 * The round recorder's "Quay video" and "Lưu video" outside the game frame (docs/nghiep-vu/151).
 * The buttons inside the game stay. Renders nothing for a game without the recorder.
 */
export function ClipControls() {
    const [view, setView] = useState<ReturnType<Clip['state']> | null>(null);

    useEffect(() => {
        const read = () => setView(recorder()?.state() ?? null);
        const onMessage = (e: MessageEvent) => {
            if (e.source !== frame()?.contentWindow || e.origin !== window.location.origin) return;
            if ((e.data as { type?: string } | null)?.type === 'g9k:clip') read();
        };
        window.addEventListener('message', onMessage);
        read(); // the game may have mounted before this strip
        return () => window.removeEventListener('message', onMessage);
    }, []);

    if (!view) return null;

    // "Lưu video" hands the file straight to the device: the game owns the download (one
    // implementation for both bars, the a[download] way recorders save). Sharing the file
    // afterwards is the player's own step; "Thách bạn" shares the game's link.
    return (
        <>
            <button
                type="button"
                data-testid="clip-toggle"
                aria-pressed={view.on}
                onClick={() => recorder()?.toggle()}
                className={`${BUTTON} ${view.on ? 'border-red-500 bg-red-500/10 text-color_text' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
            >
                {view.toggleLabel}
            </button>
            <button
                type="button"
                data-testid="clip-save"
                disabled={!view.file}
                onClick={() => recorder()?.save()}
                className={`${BUTTON} border-border_detail text-color_text enabled:hover:bg-color_hover`}
            >
                {view.saveLabel}
            </button>
        </>
    );
}
