'use client';

/**
 * "Góp ý của game thủ" on /studio/insights (docs/nghiep-vu/95-gop-y-theo-game.md §3.2): how often each tag
 * was tapped, and the words "Admin Game9K" passed on about one of the studio's games, by the version played,
 * to make the next build (doc 71). Nothing says who wrote them. Read only: a studio cannot answer (A7).
 */
import { useCallback, useEffect, useState } from 'react';
import { ui } from '@/src/components/studio-ui';
import { useLanguage } from '@/src/context/languageContext';
import type { StudioFeedback, StudioFeedbackGame } from '@/src/lib/game-voice/notes';
import { TAG_KINDS, teamWords, type TagKind } from '@/src/lib/game-voice/rules';
import { api } from '@/src/app/[lang]/studio/studio-shared';
import { useStudioFeedbackCopy } from './copy';

export default function StudioFeedbackSection() {
    const { locale } = useLanguage();
    const c = useStudioFeedbackCopy();
    const [games, setGames] = useState<StudioFeedbackGame[] | null>(null);
    const [slug, setSlug] = useState('');
    const [data, setData] = useState<{ slug: string; view: StudioFeedback } | null>(null);
    const [version, setVersion] = useState('');
    const [kind, setKind] = useState<TagKind | 'ALL'>('ALL');
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            if (!slug) {
                const r = await api<{ games: StudioFeedbackGame[] }>('/api/studio/feedback');
                if (!r.ok) return setFailed(true);
                setGames(r.data.games);
                setSlug(r.data.games[0]?.slug ?? '');
                return;
            }
            const r = await api<StudioFeedback>(`/api/studio/feedback?game=${encodeURIComponent(slug)}`);
            if (r.ok) setData({ slug, view: r.data });
            else setFailed(true);
        } catch {
            setFailed(true);
        }
    }, [slug]);
    useEffect(() => {
        void load();
    }, [load]);

    // A studio without a game on the shelf has nothing to read yet.
    if (games?.length === 0) return null;
    const view = data?.slug === slug ? data.view : null;
    const versions = view ? [...new Set(view.notes.map((n) => n.version ?? '?'))] : [];
    const notes = view?.notes.filter((n) => (!version || (n.version ?? '?') === version) && (kind === 'ALL' || n.kind === kind)) ?? [];
    const label = (v: string | null) => (v && v !== '?' ? `${c.version} ${v}${v === view?.version ? ` (${c.live})` : ''}` : c.noVersion);
    const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

    return (
        <section id="player-feedback" data-testid="studio-feedback" data-clarity-mask="true" aria-labelledby="sfb-title" className={`${ui.card} mt-6 scroll-mt-24 shadow-lg`}>
            <h2 id="sfb-title" className={ui.h2}>{c.title}</h2>
            <p className="mt-1 max-w-[75ch] text-[15px] leading-relaxed text-color_text_sec">{c.lead}</p>
            {failed ? (
                <div role="alert" className="mt-4 flex flex-wrap items-center gap-3">
                    <p className={ui.error}>{c.failed}</p>
                    <button type="button" className={ui.secondary} onClick={() => void load()}>{c.retry}</button>
                </div>
            ) : null}
            {games ? (
                <div className="mt-4 grid gap-3 sm:max-w-2xl sm:grid-cols-2">
                    <label className={ui.label}>
                        {c.game}
                        <select value={slug} onChange={(e) => { setSlug(e.target.value); setVersion(''); setKind('ALL'); }} className={`mt-1 ${ui.input}`}>
                            {games.map((g) => <option key={g.slug} value={g.slug}>{g.title} ({g.notes})</option>)}
                        </select>
                    </label>
                    <label className={ui.label}>
                        {c.version}
                        <select value={version} onChange={(e) => setVersion(e.target.value)} className={`mt-1 ${ui.input}`}>
                            <option value="">{c.everyVersion}</option>
                            {versions.map((v) => <option key={v} value={v}>{label(v)}</option>)}
                        </select>
                    </label>
                </div>
            ) : null}
            {!view ? (failed ? null : <div aria-hidden="true" className="mt-5 h-40 animate-pulse rounded-xl bg-color_hover motion-reduce:animate-none" />) : (
                <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="min-w-0">
                        <h3 className={ui.h3}>{c.notes}</h3>
                        <div role="group" aria-label={c.notes} className="mt-2 flex flex-wrap gap-2">
                            {(['ALL', ...TAG_KINDS] as const).map((k) => (
                                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`min-h-11 rounded-full border px-4 text-sm font-medium ${kind === k ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                                    {k === 'ALL' ? c.everyKind : c[`kind_${k}`]}
                                </button>
                            ))}
                        </div>
                        {notes.length ? (
                            <ul className="mt-3 grid gap-3">
                                {notes.map((n) => (
                                    <li key={n.id} className={`${ui.inset} min-w-0`}>
                                        <p className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-color_text_sec">
                                            <span className="font-semibold text-color_text">{c[`kind_${n.kind}`]}</span>
                                            <span>{label(n.version)}</span>
                                            <span>{c.from}</span>
                                            <time dateTime={n.day}>{day(n.day)}</time>
                                        </p>
                                        <p lang={n.lang ?? undefined} dir="auto" className="mt-1 whitespace-pre-wrap break-words text-color_text">{n.body}</p>
                                        {n.adminNote ? <p className="mt-2 border-l-4 border-color_accent pl-3 text-[15px] text-color_text_sec"><span className="font-semibold text-color_text">{c.adminNote}:</span> {n.adminNote}</p> : null}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-3 text-[15px] text-color_text_sec">{c.none}</p>
                        )}
                        {notes.some((n) => n.body.includes('•••')) ? <p className="mt-3 text-[13px] text-color_text_sec">{c.masked}</p> : null}
                    </div>
                    <aside className="grid min-w-0 gap-5">
                        <div>
                            <h3 className={ui.h3}>{c.tags}</h3>
                            {TAG_KINDS.map((k) => {
                                const list = view.tags.filter((t) => t.kind === k && t.count > 0).sort((a, b) => b.count - a.count);
                                return list.length ? (
                                    <div key={k} className="mt-2">
                                        <p className="text-[13px] font-semibold text-color_text_sec">{c[`kind_${k}`]}</p>
                                        <ul>
                                            {list.map((t) => (
                                                <li key={t.id} className="flex justify-between gap-3 py-1 text-[15px] text-color_text">
                                                    <span className="min-w-0 break-words">{teamWords(locale, t.label, t.labelEn)}</span>
                                                    <span className="font-semibold tabular-nums">{t.count}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : null;
                            })}
                        </div>
                        {view.ideas.length ? (
                            <div>
                                <h3 className={ui.h3}>{c.ideas}</h3>
                                <ul>
                                    {view.ideas.map((i) => (
                                        <li key={i.id} className="flex justify-between gap-3 py-1 text-[15px] text-color_text">
                                            <span className="min-w-0 break-words">{teamWords(locale, i.title, i.titleEn)}</span>
                                            <span className="shrink-0 font-semibold tabular-nums">+{i.votes}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}
                    </aside>
                </div>
            )}
        </section>
    );
}
