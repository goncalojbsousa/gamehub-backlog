'use client';

/**
 * G5 · "Link riêng của studio" on /studio/insights: each live game's own link
 * (`/play/<game>?via=<code>`) with a copy button, and the link's totals over
 * the last 28 days. Totals under VIA_K read "not enough sample". Loaded on its
 * own so a failure here never hides the market numbers.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { ViaView } from '@/src/lib/studio/via';
import { api } from '../studio-shared';
import { Icon, ui } from '@/src/components/studio-ui';
import { fill, useInsightsCopy, type InsightsCopy } from './copy';

export function Via() {
    const { locale } = useLanguage();
    const c = useInsightsCopy();
    const [data, setData] = useState<ViaView | null>(null);
    const [failed, setFailed] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);

    useEffect(() => {
        void api<ViaView>('/api/studio/insights/via').then((r) => (r.ok ? setData(r.data) : setFailed(true)));
    }, []);

    const copy = useCallback(async (link: string) => {
        try {
            await navigator.clipboard.writeText(link);
            setCopied(link);
            setTimeout(() => setCopied((x) => (x === link ? null : x)), 2500);
        } catch {
            /* the link stays selectable in the box */
        }
    }, []);

    if (failed) return null;
    if (!data) return <div aria-hidden="true" className={`${ui.card} mt-6 h-40 animate-pulse motion-reduce:animate-none`} />;

    const date = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
    const fmt = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 1 });
    const v = (x: number | null) => (x == null ? <span className="text-[13px] text-color_text_sec">{c.notEnough}</span> : <span className="tabular-nums">{fmt(x)}</span>);
    const games = data.studios.flatMap((s) => s.games.map((g) => ({ ...g, studio: s.name })));
    const many = data.studios.length > 1;

    return (
        <section className={`${ui.card} mt-6 shadow-lg`} aria-labelledby="ins-via" id="studio-link">
            <h2 id="ins-via" className={ui.h2}>
                {c.via.title}
            </h2>
            <p className="mt-1 max-w-[75ch] text-[15px] leading-relaxed text-color_text_sec">{c.via.lead}</p>
            {!data.available ? (
                <p className="mt-4 text-[15px] text-color_text">{c.via.notAvailable}</p>
            ) : !games.length ? (
                <p className="mt-4 text-[15px] text-color_text">{c.via.none}</p>
            ) : (
                <>
                    <p className="mt-3 text-[13px] font-medium text-color_text_sec">{fill(c.via.window, { days: 28, from: date(data.from), to: date(data.to) })}</p>
                    <ul className="mt-4 grid gap-4 lg:grid-cols-2">
                        {games.map((g) => (
                            <li key={g.slug} className={`${ui.inset} min-w-0`}>
                                <p className="font-semibold text-color_text">
                                    {g.title}
                                    {many && <span className="text-[13px] font-normal text-color_text_sec"> · {fill(c.via.studio, { name: g.studio })}</span>}
                                </p>
                                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                                    <input
                                        readOnly
                                        value={g.link}
                                        aria-label={`${c.via.title}: ${g.title}`}
                                        onFocus={(e) => e.currentTarget.select()}
                                        className={`${ui.input} min-w-0 flex-1 font-mono`}
                                    />
                                    <button type="button" className={`${ui.secondary} shrink-0`} onClick={() => void copy(g.link)} aria-live="polite">
                                        <Icon name={copied === g.link ? 'check' : 'file'} className="h-4 w-4" />
                                        {copied === g.link ? c.via.copied : c.via.copy}
                                    </button>
                                </div>
                                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[15px] sm:grid-cols-4">
                                    <Cell label={c.via.colOpens}>{v(g.opens)}</Cell>
                                    <Cell label={c.via.colSessions}>{v(g.sessions)}</Cell>
                                    <Cell label={c.via.colMinutes}>{v(g.playMin)}</Cell>
                                    <Cell label={c.via.colPerSession}>{v(g.minPerSession)}</Cell>
                                </dl>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <ViaNotes c={c} k={data.k} />
        </section>
    );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="text-[13px] text-color_text_sec">{label}</dt>
            <dd className="font-semibold text-color_text">{children}</dd>
        </div>
    );
}

function ViaNotes({ c, k }: { c: InsightsCopy; k: number }) {
    return (
        <div className="mt-4 grid gap-2 text-[13px] leading-relaxed text-color_text_sec">
            <p className="flex gap-2">
                <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{fill(c.via.privacy, { k })}</span>
            </p>
            <p>{c.via.rules}</p>
            <ul className="list-disc pl-5">
                {c.via.how.map((h) => (
                    <li key={h}>{h}</li>
                ))}
            </ul>
        </div>
    );
}
