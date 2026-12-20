'use client';

/**
 * G7 · Devlog on a studio's game page (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md):
 * write a short plain-text note to players, see what is waiting, live or
 * refused (with the reason), and take a note down. The same checks as the
 * server run while typing, so a note with a link never leaves the page.
 */

import { useCallback, useEffect, useId, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { DEVLOG_MAX, DEVLOG_MAX_LINES, DEVLOG_MIN, DEVLOG_PER_30_DAYS, cleanDevlog, devlogProblems, type DevlogEntry, type DevlogProblem, type DevlogStatus } from '@/src/lib/studio/devlog-rules';
import { Pill, ui, type Tone } from '@/src/components/studio-ui';
import { api, useStudioError } from '../../studio-shared';

interface Data {
    entries: DevlogEntry[];
    left: number;
    pending: boolean;
    live: boolean;
}

const TONE: Record<DevlogStatus, Tone> = { PENDING: 'neutral', PUBLISHED: 'success', REJECTED: 'danger', HIDDEN: 'muted' };

export function GameDevlog({ slug }: { slug: string }) {
    const { t, locale } = useLanguage();
    const errorText = useStudioError();
    const [data, setData] = useState<Data | null>(null);
    const [body, setBody] = useState('');
    const [touched, setTouched] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
    const [confirming, setConfirming] = useState<string | null>(null);
    const fieldId = useId();
    const hintId = useId();

    const url = `/api/studio/games/${encodeURIComponent(slug)}/devlogs`;
    const load = useCallback(async () => {
        const r = await api<Data>(url);
        if (r.ok) setData(r.data);
    }, [url]);
    useEffect(() => {
        void load();
    }, [load]);
    // A notice links here (`#devlog`); the section only exists once the notes arrive.
    const ready = data !== null;
    useEffect(() => {
        if (ready && window.location.hash === '#devlog') document.getElementById('devlog')?.scrollIntoView();
    }, [ready]);

    if (!data) return null;
    const problems = devlogProblems(body);
    const problemText = (p: DevlogProblem) => t(`devlog.problem.${p}` as TranslationKey, { min: DEVLOG_MIN, max: DEVLOG_MAX, lines: DEVLOG_MAX_LINES });
    const blocked = !data.live ? 'devlog.edit.offShelf' : data.pending ? 'devlog.edit.pending' : data.left === 0 ? 'devlog.edit.limit' : null;
    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

    async function send(e: React.FormEvent) {
        e.preventDefault();
        setTouched(true);
        if (problems.length || blocked) return;
        setBusy(true);
        setMessage(null);
        const r = await api<{ error?: string; problems?: DevlogProblem[] }>(url, { method: 'POST', body: JSON.stringify({ body: cleanDevlog(body) }) });
        setBusy(false);
        if (r.ok) {
            setBody('');
            setTouched(false);
            setMessage({ ok: true, text: t('devlog.edit.sent') });
        } else if (r.data.error === 'devlog_problems' && r.data.problems?.length) setMessage({ ok: false, text: r.data.problems.map(problemText).join(' ') });
        else if (r.data.error === 'devlog_pending') setMessage({ ok: false, text: t('devlog.edit.pending') });
        else if (r.data.error === 'devlog_limit') setMessage({ ok: false, text: t('devlog.edit.limit', { max: DEVLOG_PER_30_DAYS }) });
        else setMessage({ ok: false, text: errorText(r.data.error) });
        void load();
    }

    async function remove(id: string) {
        if (confirming !== id) return setConfirming(id);
        setConfirming(null);
        setBusy(true);
        const r = await api<{ error?: string }>(`${url}/${id}`, { method: 'DELETE' });
        setBusy(false);
        if (!r.ok) setMessage({ ok: false, text: errorText(r.data.error) });
        void load();
    }

    return (
        <section id="devlog" aria-labelledby="devlog-title" className="scroll-mt-28 bg-background pb-12 sm:pb-16">
            <div className="mx-auto grid w-full max-w-[1240px] gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:px-8">
                <form onSubmit={send} className={`${ui.card} space-y-3`} noValidate>
                    <h2 id="devlog-title" className={ui.h2}>
                        {t('devlog.edit.title')}
                    </h2>
                    <p className="text-[15px] leading-relaxed text-color_text_sec">{t('devlog.edit.lead')}</p>
                    <label htmlFor={fieldId} className="sr-only">
                        {t('devlog.edit.title')}
                    </label>
                    <textarea
                        id={fieldId}
                        className={`${ui.input} min-h-32 resize-y leading-relaxed`}
                        value={body}
                        maxLength={DEVLOG_MAX * 2}
                        rows={4}
                        placeholder={t('devlog.edit.placeholder')}
                        aria-describedby={hintId}
                        aria-invalid={touched && problems.length > 0}
                        disabled={Boolean(blocked)}
                        onChange={(e) => setBody(e.target.value)}
                        onBlur={() => body && setTouched(true)}
                    />
                    <div id={hintId} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-[13px] text-color_text_sec">
                        <span className="tabular-nums">{t('devlog.edit.count', { n: cleanDevlog(body).length, max: DEVLOG_MAX })}</span>
                        <span>{blocked ? t(blocked as TranslationKey, { max: DEVLOG_PER_30_DAYS }) : t('devlog.edit.left', { n: data.left })}</span>
                    </div>
                    {touched && problems.length > 0 && (
                        <ul role="alert" className="list-disc space-y-1 pl-5 text-[15px] text-color_error">
                            {problems.map((p) => (
                                <li key={p}>{problemText(p)}</li>
                            ))}
                        </ul>
                    )}
                    <button type="submit" className={ui.primary} disabled={busy || Boolean(blocked) || !body.trim()}>
                        {t('devlog.edit.send')}
                    </button>
                    {message && (
                        <p role="status" className={message.ok ? 'text-[15px] text-color_text' : ui.error}>
                            {message.text}
                        </p>
                    )}
                </form>

                <div className={ui.card}>
                    {data.entries.length === 0 ? (
                        <p className="text-[15px] text-color_text_sec">{t('devlog.edit.empty')}</p>
                    ) : (
                        <ul className="divide-y divide-border_detail">
                            {data.entries.map((d) => (
                                <li key={d.id} className="py-3 first:pt-0 last:pb-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Pill tone={TONE[d.status]}>{t(`devlog.status.${d.status}` as TranslationKey)}</Pill>
                                        <span className="mr-auto text-[13px] text-color_text_sec">{date(d.publishedAt ?? d.createdAt)}</span>
                                        <button type="button" className={`${ui.quiet} px-2`} disabled={busy} onClick={() => void remove(d.id)}>
                                            {confirming === d.id ? t('devlog.edit.removeSure') : t('devlog.edit.remove')}
                                        </button>
                                    </div>
                                    <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed text-color_text">{d.body}</p>
                                    {d.reviewNote && (
                                        <p className="mt-2 text-[13px] text-color_text_sec">
                                            <span className="font-semibold">{t('devlog.edit.reason')}: </span>
                                            {d.reviewNote}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
