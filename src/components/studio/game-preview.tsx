'use client';

/**
 * G3 · "Xem trước" on /studio/submit: the link in the shelf's own frame (same sandbox, same g9k.js
 * bridge, same page CSP), at 390×844 or 1440×900, with the self-checks updating as the studio plays.
 * Nothing is recorded or shared: see src/lib/studio/preview.ts. Loaded only when opened.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStudioCopy } from '@/src/app/[lang]/studio/copy';
import type { FrameEvent } from '@/src/lib/playground/inspector';
import type { ScanReport } from '@/src/lib/studio/scan';
import { PREVIEW_CHECKS, PREVIEW_SIZES, fitScale, previewChecks, answerSaves, previewEvent, previewFrame, type PreviewSize, type PreviewState } from '@/src/lib/studio/preview';

const BADGE: Record<PreviewState, string> = {
    pass: 'bg-emerald-200 text-emerald-900 dark:bg-emerald-800 dark:text-emerald-50',
    fail: 'bg-rose-700 text-white',
    wait: 'bg-color_main text-color_text_sec',
};
const chip = 'min-h-11 rounded-full border px-4 text-sm font-medium';

/** `scan`: the automatic link check the form already ran (GameScan), so the page is not fetched twice. */
export default function GamePreview({ url, title, scan, onClose }: { url: string; title: string; scan: ScanReport | null; onClose: () => void }) {
    const c = useStudioCopy();
    const [size, setSize] = useState<PreviewSize>('phone');
    const [run, setRun] = useState(0);
    const [loadMs, setLoadMs] = useState<number | null>(null);
    const [events, setEvents] = useState<FrameEvent[]>([]);
    const [room, setRoom] = useState({ w: 390, h: 600 });
    const frameRef = useRef<HTMLIFrameElement>(null);
    const boxRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const openedAt = useRef(0);
    const page = typeof window === 'undefined' ? { origin: '', host: '' } : { origin: window.location.origin, host: window.location.hostname };
    const frame = useMemo(() => previewFrame(url, page.origin), [url, page.origin]);

    // A dialog: focus starts on "close", Escape closes, the page behind does not scroll.
    useEffect(() => {
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = overflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    useEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const measure = () => setRoom({ w: box.clientWidth, h: box.clientHeight });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(box);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        openedAt.current = performance.now();
        setLoadMs(null);
        setEvents([]);
        const onMessage = (e: MessageEvent) => {
            const win = frameRef.current?.contentWindow;
            if (!win || e.source !== win) return;
            answerSaves(e);
            const event = previewEvent(e.data, e.origin, url, page.origin, frame.opaque, Math.round(performance.now() - openedAt.current));
            if (event) setEvents((list) => [...list, event].slice(-50));
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [url, run, page.origin, frame.opaque]);

    const checks = previewChecks(url, page.host, scan, loadMs, events);
    const [w, h] = PREVIEW_SIZES[size];
    const scale = fitScale(PREVIEW_SIZES[size], room);

    // On <body>: the form sits in a transformed card, which would pin a fixed layer to it.
    return createPortal(
        <div role="dialog" aria-modal="true" aria-labelledby="pv-title" className="fixed inset-0 z-[70] flex flex-col bg-background">
            <header className="flex flex-wrap items-center gap-2 border-b border-border_detail px-3 py-2 sm:px-5">
                <h2 id="pv-title" className="min-w-0 basis-full truncate text-base font-semibold text-color_text sm:basis-auto sm:flex-1">
                    {c.pvTitle}
                    {title.trim() ? ` · ${title.trim()}` : ''}
                </h2>
                <div role="radiogroup" aria-label={c.pvSize} className="flex gap-2">
                    {(Object.keys(PREVIEW_SIZES) as PreviewSize[]).map((id) => (
                        <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={size === id}
                            onClick={() => setSize(id)}
                            className={`${chip} ${size === id ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text'}`}
                        >
                            {id === 'phone' ? c.pvPhone : c.pvLaptop}
                        </button>
                    ))}
                </div>
                <button type="button" onClick={() => setRun((n) => n + 1)} className={`${chip} border-border_detail text-color_text`}>
                    {c.pvReload}
                </button>
                <button ref={closeRef} type="button" onClick={onClose} className={`${chip} border-border_detail text-color_text`}>
                    {c.pvClose}
                </button>
            </header>
            <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-1">
                <div ref={boxRef} className="relative min-h-0 overflow-hidden bg-color_sec p-2">
                    <p className="absolute left-2 top-1 text-xs text-color_text_sec">
                        {w}×{h} · {Math.round(scale * 100)}%
                    </p>
                    <div className="mx-auto mt-4 overflow-hidden" style={{ width: Math.floor(w * scale), height: Math.floor(h * scale) }}>
                        <iframe
                            key={`${url}-${run}`}
                            ref={frameRef}
                            src={url}
                            title={c.pvTitle}
                            onLoad={() => setLoadMs((ms) => ms ?? Math.round(performance.now() - openedAt.current))}
                            allow={frame.allow}
                            allowFullScreen
                            referrerPolicy={frame.referrerPolicy}
                            sandbox={frame.sandbox}
                            className="block border-0 bg-white"
                            style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0' }}
                        />
                    </div>
                </div>
                <aside aria-labelledby="pv-checks" className="max-h-[38dvh] overflow-y-auto border-t border-border_detail p-3 lg:max-h-none lg:border-l lg:border-t-0 sm:p-4">
                    <h3 id="pv-checks" className="font-semibold text-color_text">{c.pvChecks}</h3>
                    <p className="mt-1 text-[13px] text-color_text_sec">{c.pvLead}</p>
                    <ul aria-live="polite" className="mt-3 space-y-2">
                        {PREVIEW_CHECKS.map((id) => (
                            <li key={id} className="flex items-start gap-3">
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium text-color_text">{c.pvCheck[id][0]}</span>
                                    {checks[id] === 'fail' ? <span className="block text-[13px] text-color_text_sec">{c.pvCheck[id][1]}</span> : null}
                                </span>
                                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[checks[id]]}`}>{c.pvState[checks[id]]}</span>
                            </li>
                        ))}
                    </ul>
                </aside>
            </div>
        </div>,
        document.body,
    );
}
