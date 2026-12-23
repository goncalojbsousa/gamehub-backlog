'use client';

/**
 * "Thử game trước khi gửi": opens a studio's build in the play page's own frame
 * settings and reports what can be told from outside it. The address is never
 * read from the page's link: only what the visitor pastes is opened.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Manifesto } from '@/src/components/manifesto';
import { GameScan } from '@/src/components/studio/game-scan';
import { TESTED_KEY, gameUrl, inspect, readFrameEvent, type CheckId, type CheckState, type FrameEvent } from '@/src/lib/playground/inspector';
import { put, usePlaygroundCopy } from '../copy';
import { PlaygroundShell, card, input, primary } from '../shared';
import { EXAMPLE_PATH } from './example';
import { answerSaves, previewFrame } from '@/src/lib/studio/preview';
import { SdkExample } from './sdk-example';
import { SdkKit } from './sdk-kit';
import { StudyNotes } from './study-notes';
import { useStudyNotesCopy } from './copy';

/**
 * Viewports of real devices in CSS pixels (19/12/2026: 360x640 was a 9:16 phone of 2014 and made
 * today's games look squat). Phone: iPhone 12-16 and most Android phones, 390x844 (about 9:19.5).
 * Tablet: iPad Air / 10th gen, 820x1180. The game always gets this exact viewport; on a smaller
 * screen the whole frame is scaled down, never squeezed, so what the studio sees keeps its shape.
 */
const FRAMES = { phone: [390, 844], wide: [844, 390], tablet: [820, 1180], laptop: [1440, 900], full: [0, 640] } as const;
type FrameId = keyof typeof FRAMES;
const BADGE: Record<CheckState, string> = {
    pass: 'bg-emerald-200 text-emerald-900 dark:bg-emerald-800 dark:text-emerald-50',
    fail: 'bg-rose-700 text-white',
    wait: 'bg-color_main text-color_text_sec',
};

/** A message as short text: JSON when it can be, cut to 200 characters. Shown as text, never as HTML. */
function describe(data: unknown): string {
    let text: string;
    try {
        text = typeof data === 'string' ? data : JSON.stringify(data) ?? String(data);
    } catch {
        text = String(data);
    }
    return text.length > 200 ? `${text.slice(0, 200)}…` : text;
}

export function InspectorView({ site, example }: { site: string; example: string }) {
    const c = usePlaygroundCopy();
    const notes = useStudyNotesCopy();
    const [typed, setTyped] = useState('https://');
    const [game, setGame] = useState<{ url: string; run: number } | null>(null);
    const [bad, setBad] = useState(false);
    const [frame, setFrame] = useState<FrameId>('phone');
    const [loadMs, setLoadMs] = useState<number | null>(null);
    const [events, setEvents] = useState<FrameEvent[]>([]);
    const [raw, setRaw] = useState<Array<{ at: number; origin: string; text: string }>>([]);
    const [portal, setPortal] = useState(false);
    const frameRef = useRef<HTMLIFrameElement>(null);
    const boxRef = useRef<HTMLDivElement>(null);
    const openedAt = useRef(0);
    // Room for the frame: the box's inner width, and the window's height less the header and buttons.
    const [room, setRoom] = useState<{ w: number; h: number } | null>(null);

    useEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const measure = () => setRoom({ w: box.clientWidth - 16, h: Math.max(420, window.innerHeight - 160) });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(box);
        window.addEventListener('resize', measure);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [game]);

    useEffect(() => {
        if (!game) return;
        const onMessage = (e: MessageEvent) => {
            if (e.source !== frameRef.current?.contentWindow) return;
            answerSaves(e);
            const at = Math.round(performance.now() - openedAt.current);
            const event = readFrameEvent(e.data, at);
            if (event) setEvents((list) => [...list, event].slice(-50));
            else setRaw((list) => [...list, { at, origin: e.origin, text: describe(e.data) }].slice(-30));
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [game]);

    const start = (url: string) => {
        openedAt.current = performance.now();
        setLoadMs(null);
        setEvents([]);
        setRaw([]);
        setPortal(false);
        try {
            sessionStorage.setItem(TESTED_KEY, url);
        } catch {
            /* storage is off: the studio types the link again */
        }
        setGame((g) => ({ url, run: (g?.run ?? 0) + 1 }));
    };
    const open = (e: FormEvent) => {
        e.preventDefault();
        const url = gameUrl(typed);
        setBad(!url);
        if (url) start(url);
    };
    /** The worked example, from this site: the address box is left as the studio typed it. */
    const runExample = () => {
        setBad(false);
        start(new URL(EXAMPLE_PATH, window.location.origin).toString());
        document.getElementById('pg-frame')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const result = game ? inspect(game.url, loadMs, events) : null;
    const shelf = game ? previewFrame(game.url, window.location.origin) : null;
    const [w, h] = FRAMES[frame];
    // Scaled as one piece (transform), so the game still lays out at w x h and keeps its proportions.
    const scale = w && room ? Math.min(1, room.w / w, room.h / h) : 1;

    return (
        <PlaygroundShell title={c.testTitle} lead={c.testLead} wide>
            <div className="mt-6">
                <Manifesto variant="studio" />
            </div>
            <form onSubmit={open} className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-end">
                <label className="min-w-0 flex-1 text-sm font-medium text-color_text">
                    {c.testUrl}
                    <input className={`${input} mt-2`} type="url" inputMode="url" maxLength={500} value={typed} onChange={(e) => setTyped(e.target.value)} aria-invalid={bad} />
                </label>
                <button type="submit" className={primary}>{c.testOpen}</button>
            </form>
            {bad ? <p role="alert" className="mt-2 text-sm text-red-600">{c.testBadUrl}</p> : null}

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div id="pg-frame" className="min-w-0 scroll-mt-28">
                    {game ? (
                        <>
                            <div role="radiogroup" aria-label={c.testTitle} className="flex flex-wrap gap-2">
                                {(Object.keys(FRAMES) as FrameId[]).map((id) => (
                                    <button
                                        key={id}
                                        type="button"
                                        role="radio"
                                        aria-checked={frame === id}
                                        onClick={() => setFrame(id)}
                                        className={`rounded-full border px-3 py-1.5 text-sm ${frame === id ? 'border-color_accent bg-color_accent font-semibold text-white dark:text-background' : 'border-border_detail text-color_text'}`}
                                    >
                                        {c.frames[id]}
                                        {FRAMES[id][0] ? ` ${FRAMES[id][0]}×${FRAMES[id][1]}` : ''}
                                    </button>
                                ))}
                            </div>
                            <div ref={boxRef} className="mt-3 overflow-hidden rounded-lg border border-border_detail bg-color_sec p-2">
                                {w && scale < 1 ? (
                                    <p className="mb-2 text-center text-xs text-color_text_sec">
                                        {w}×{h} · {Math.round(scale * 100)}%
                                    </p>
                                ) : null}
                                <div className="mx-auto overflow-hidden" style={w ? { width: Math.floor(w * scale), height: Math.floor(h * scale) } : undefined}>
                                    <iframe
                                        key={game.run}
                                        ref={frameRef}
                                        src={game.url}
                                        title={c.testTitle}
                                        onLoad={() => setLoadMs((ms) => ms ?? Math.round(performance.now() - openedAt.current))}
                                        // G3: exactly the shelf's frame (sandbox, features, referrer): src/lib/studio/preview.ts.
                                        allow={shelf?.allow}
                                        allowFullScreen
                                        referrerPolicy="no-referrer"
                                        sandbox={shelf?.sandbox}
                                        className="block border-0 bg-white"
                                        style={w ? { width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0' } : { width: '100%', height: h }}
                                    />
                                </div>
                            </div>
                            <p className="mt-2 text-xs text-color_text_sec">{c.blankNote}</p>
                        </>
                    ) : (
                        <p className="hidden min-h-80 items-center justify-center rounded-lg border-2 border-dashed border-border_detail text-color_text_sec lg:flex">{c.testEmpty}</p>
                    )}
                </div>

                {/* Room at the bottom: the "Hỏi Chip" button floats over the corner of this column on a laptop. */}
                <aside className="space-y-4 lg:pb-24">
                    {game ? <GameScan url={game.url} embedded={events.length > 0 || raw.length > 0} onReport={(r) => setPortal(r.rounds === 'portal')} /> : null}
                    <section aria-labelledby="pg-auto" className={card}>
                        <h2 id="pg-auto" className="font-semibold text-color_text">{c.autoTitle}</h2>
                        <ul aria-live="polite" className="mt-3 space-y-3">
                            {(Object.keys(c.checks) as CheckId[]).map((id) => {
                                const state = result?.[id] ?? 'wait';
                                const [name, help] = c.checks[id];
                                return (
                                    <li key={id} className="flex items-start gap-3">
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-medium text-color_text">{name}</span>
                                            <span className="block text-xs text-color_text_sec">{id === 'load' && loadMs !== null ? `${put(c.loadTime, (loadMs / 1000).toFixed(1))}. ${help}` : help}</span>
                                        </span>
                                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[state]}`}>{c.states[state]}</span>
                                    </li>
                                );
                            })}
                        </ul>
                        <p className="mt-4 text-xs text-color_text_sec">
                            {c.sdkNote} <a href="#report-rounds" className="text-color_accent underline">{c.sdkFile}</a>
                        </p>
                    </section>

                    <section aria-labelledby="pg-log" className={card}>
                        <h2 id="pg-log" className="font-semibold text-color_text">{c.log}</h2>
                        {events.length === 0 ? (
                            <p className="mt-2 text-sm text-color_text_sec">{c.logEmpty}</p>
                        ) : (
                            <ol className="mt-2 max-h-48 space-y-1 overflow-y-auto font-mono text-xs text-color_text">
                                {events.map((e, i) => (
                                    <li key={i}>
                                        {(e.at / 1000).toFixed(1)}s · {e.type === 'round_start' ? c.logStart : e.type === 'round_end' ? c.logEnd : e.type === 'ready' ? c.logReady : e.type === 'learn' ? notes.log.replace('{id}', e.note ?? '') : `${c.logError} ${e.kind ?? ''}`}
                                        {e.score !== undefined ? ` · ${put(c.logScore, e.score)}` : ''}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>

                    <section aria-labelledby="pg-raw" className={card}>
                        <h2 id="pg-raw" className="font-semibold text-color_text">{c.rawTitle}</h2>
                        <p className="mt-1 text-xs text-color_text_sec">{c.rawNote}</p>
                        {raw.length === 0 ? (
                            <p className="mt-2 text-sm text-color_text_sec">{c.rawEmpty}</p>
                        ) : (
                            <ol className="mt-2 max-h-48 space-y-1 overflow-y-auto break-all font-mono text-xs text-color_text">
                                {raw.map((m, i) => (
                                    <li key={i}>
                                        {(m.at / 1000).toFixed(1)}s · {m.origin} · {m.text}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>

                    <section aria-labelledby="pg-manual" className={card}>
                        <h2 id="pg-manual" className="font-semibold text-color_text">{c.manualTitle}</h2>
                        <ul className="mt-3 space-y-2">
                            {c.manual.map((line) => (
                                <li key={line}>
                                    <label className="flex gap-3 text-sm text-color_text">
                                        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" />
                                        {line}
                                    </label>
                                </li>
                            ))}
                        </ul>
                        <Link href="/studio" className="mt-4 inline-block text-sm font-medium text-color_accent hover:underline">{c.sendGame} →</Link>
                    </section>
                </aside>
            </div>
            <SdkKit portal={portal} site={site} />
            <StudyNotes />
            <SdkExample source={example} site={site} onRun={runExample} />
        </PlaygroundShell>
    );
}
