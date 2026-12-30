'use client';

import { useState } from 'react';
import { REPORT_REASONS, embedUrl, type PublicGuide, type ReportReason } from '@/src/lib/guide-videos/rules';
import type { GuideView } from './guide-videos-view';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const QUIET = `inline-flex min-h-11 items-center px-1 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text ${FOCUS}`;
const SMALL = `min-h-11 rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-60 ${FOCUS}`;

/** One approved YouTube video: the game's own cover until play is pressed, then YouTube's player with nothing over it. */
export function YouTubeCard({ view, video, playing, canReport, onPlay, onClose }: {
    view: GuideView;
    video: PublicGuide;
    playing: boolean;
    canReport: boolean;
    onPlay: () => void;
    onClose: () => void;
}) {
    const { c } = view;
    const topic = c[`t_${video.topic}`];
    const [asking, setAsking] = useState(false);
    const [busy, setBusy] = useState(false);
    const [said, setSaid] = useState<'reported' | 'n_failed' | null>(null);

    async function report(reason: ReportReason) {
        setBusy(true);
        const ok = await fetch(`/api/guide-videos/${video.id}/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason }) }).then((r) => r.ok, () => false);
        setSaid(ok ? 'reported' : 'n_failed');
        setAsking(!ok);
        setBusy(false);
        if (ok) onClose();
    }

    if (said === 'reported') return <li role="status" className="rounded-lg border border-border_detail bg-background p-4 text-sm text-color_text">{c.reported}</li>;
    return (
        <li data-guide={video.id} className={`min-w-0 ${playing ? 'sm:col-span-2' : ''}`}>
            {playing ? (
                <iframe
                    src={embedUrl(video.videoId, view.lang)}
                    title={`YouTube · ${topic}`}
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="aspect-video min-h-[200px] w-full rounded-lg border-0 bg-black"
                />
            ) : (
                <button type="button" onClick={onPlay} aria-label={c.play.replace('{topic}', topic)} className={`relative block aspect-video w-full overflow-hidden rounded-lg bg-black ${FOCUS}`}>
                    {/* The game's cover, not YouTube's picture: asking YouTube for one would tell it who opened this page. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={view.cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-60" />
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-black/80 ps-1 text-2xl text-white">▶</span>
                    </span>
                </button>
            )}
            <div className="flex flex-wrap items-center gap-x-3">
                <p className="text-sm font-medium text-color_text">{topic} · YouTube</p>
                <span className="ms-auto flex gap-3">
                    {playing ? <button type="button" onClick={onClose} className={QUIET}>{c.close}</button> : null}
                    {canReport && !asking ? <button type="button" onClick={() => setAsking(true)} className={QUIET}>{c.report}</button> : null}
                </span>
            </div>
            {asking ? (
                <div role="group" aria-label={c.why}>
                    <p className="text-sm font-semibold text-color_text">{c.why}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {REPORT_REASONS.map((r) => <button key={r} type="button" disabled={busy} onClick={() => void report(r)} className={SMALL}>{c[`r_${r}`]}</button>)}
                        <button type="button" disabled={busy} onClick={() => setAsking(false)} className={QUIET}>{c.cancel}</button>
                    </div>
                </div>
            ) : null}
            <p role="status" className="text-sm text-color_text empty:hidden">{said ? c[said] : ''}</p>
        </li>
    );
}
