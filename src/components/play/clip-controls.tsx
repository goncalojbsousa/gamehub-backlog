'use client';

import { useEffect, useState } from 'react';

/** What public/g/clip.js offers on the game's window. The labels come from the game, so both places read the same. */
interface Clip {
    state: () => { on: boolean; file: File | null; link: string; toggleLabel: string; saveLabel: string };
    toggle: () => void;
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

    const save = () => {
        const { file, link } = view;
        if (!file) return;
        const download = () => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(file);
            a.download = file.name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        };
        if (navigator.canShare?.({ files: [file] })) {
            navigator.share({ files: [file], text: link }).catch((e: Error) => {
                if (e.name !== 'AbortError') download();
            });
        } else download();
    };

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
            <button type="button" data-testid="clip-save" disabled={!view.file} onClick={save} className={`${BUTTON} border-border_detail text-color_text enabled:hover:bg-color_hover`}>
                {view.saveLabel}
            </button>
        </>
    );
}
