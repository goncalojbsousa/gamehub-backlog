'use client';

/**
 * E1 · Admin "Studio" tab: make invite codes (shown once) and work the QA
 * queue of games studios send — take into QA, ask for changes, reject or
 * approve. Changes and rejections need a note the studio will read.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { QA_WORKING_DAYS, SUBMISSION_STATUSES, reviewTransition, type ReviewAction, type SubmissionStatus } from '@/src/lib/studio/rules';

interface Invite {
    id: string;
    note: string;
    createdAt: string;
    expiresAt: string;
    usedAt: string | null;
    studioName: string | null;
}

interface Row {
    id: string;
    studioName: string;
    studioActive: boolean;
    title: string;
    playUrl: string;
    imageUrl: string | null;
    gameSlug: string | null;
    category: string;
    description: string;
    ageRating: string;
    primarySkill: string | null;
    orientation: string;
    usesSdk: boolean;
    status: SubmissionStatus;
    reviewerNote: string | null;
    resubmitCount: number;
    rejectedCount: number;
    submittedAt: string;
    waitingDays: number;
}

const field = 'rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-sm text-color_text';
const btn = 'rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';
const ACTIONS: ReviewAction[] = ['take', 'changes', 'reject', 'approve'];

async function call<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data: T & { error?: string } }> {
    const res = await fetch(url, {
        ...init,
        cache: 'no-store',
        credentials: 'same-origin',
        headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
    });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

export function StudioPanel() {
    const { t, locale } = useLanguage();
    const [status, setStatus] = useState<SubmissionStatus>('SUBMITTED');
    const [rows, setRows] = useState<Row[] | null>(null);
    const [counts, setCounts] = useState<Record<string, number>>({});
    const [invites, setInvites] = useState<Invite[]>([]);
    const [note, setNote] = useState('');
    const [fresh, setFresh] = useState<{ code: string; expiresAt: string } | null>(null);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);

    const loadQueue = useCallback(async () => {
        const r = await call<{ rows: Row[]; counts: Record<string, number> }>(`/api/admin/studio/submissions?status=${status}`);
        if (r.ok) {
            setRows(r.data.rows);
            setCounts(r.data.counts);
        } else setError(t('cur.loadError'));
    }, [status, t]);

    const loadInvites = useCallback(async () => {
        const r = await call<{ invites: Invite[] }>('/api/admin/studio/invites');
        if (r.ok) setInvites(r.data.invites);
    }, []);

    useEffect(() => {
        void loadQueue();
    }, [loadQueue]);
    useEffect(() => {
        void loadInvites();
    }, [loadInvites]);

    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

    async function makeInvite(e: React.FormEvent) {
        e.preventDefault();
        setBusy('invite');
        const r = await call<{ code: string; expiresAt: string }>('/api/admin/studio/invites', { method: 'POST', body: JSON.stringify({ note }) });
        setBusy(null);
        if (!r.ok) return setError(t('cur.error'));
        setFresh({ code: r.data.code, expiresAt: r.data.expiresAt });
        setNote('');
        void loadInvites();
    }

    async function review(row: Row, action: ReviewAction) {
        const text = notes[row.id]?.trim() ?? '';
        const check = reviewTransition(row.status, action, text);
        if (!check.ok) return setError(t(check.error === 'note_required' ? 'stq.noteRequired' : 'cur.error'));
        setBusy(row.id);
        setError(null);
        const r = await call<{ status: string }>(`/api/admin/studio/submissions/${row.id}`, {
            method: 'PATCH',
            body: JSON.stringify(text ? { action, note: text } : { action }),
        });
        setBusy(null);
        if (!r.ok) return setError(t(r.data.error === 'note_required' ? 'stq.noteRequired' : 'cur.error'));
        void loadQueue();
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <section aria-labelledby="stq-invites" className="space-y-3">
                <h2 id="stq-invites" className="text-lg font-semibold text-color_text">
                    {t('stq.invitesTitle')}
                </h2>
                <form onSubmit={makeInvite} className="flex flex-wrap items-center gap-2">
                    <input className={`${field} min-w-60 flex-1`} placeholder={t('stq.notePlaceholder')} value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} />
                    <button type="submit" className={btn} disabled={busy === 'invite'}>
                        {t('stq.makeInvite')}
                    </button>
                </form>
                {fresh && (
                    <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-color_text">
                        {t('stq.codeOnce')} <code className="font-mono text-base font-bold tracking-widest">{fresh.code}</code> · {t('stq.expires')} {date(fresh.expiresAt)}
                    </p>
                )}
                {invites.length > 0 && (
                    <ul className="divide-y divide-border_detail rounded-lg border border-border_detail text-sm">
                        {invites.slice(0, 10).map((i) => (
                            <li key={i.id} className="flex flex-wrap justify-between gap-2 px-3 py-2 text-color_text">
                                <span>{i.note || '—'}</span>
                                <span className="text-color_text_sec">
                                    {i.usedAt
                                        ? `${t('stq.used')} ${date(i.usedAt)}${i.studioName ? ` · ${i.studioName}` : ''}`
                                        : new Date(i.expiresAt) < new Date()
                                          ? t('stq.expired')
                                          : `${t('stq.expires')} ${date(i.expiresAt)}`}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section aria-labelledby="stq-queue" className="space-y-3">
                <h2 id="stq-queue" className="text-lg font-semibold text-color_text">
                    {t('stq.queueTitle')}
                </h2>
                <div className="flex flex-wrap gap-2">
                    {SUBMISSION_STATUSES.map((s) => (
                        <button
                            key={s}
                            type="button"
                            aria-pressed={status === s}
                            onClick={() => setStatus(s)}
                            className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                                status === s ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'
                            }`}
                        >
                            {t(`studio.status.${s}` as TranslationKey)} ({counts[s] ?? 0})
                        </button>
                    ))}
                </div>
                {error && (
                    <p role="alert" className="text-sm text-red-600">
                        {error}
                    </p>
                )}
                {rows && rows.length === 0 && <p className="text-sm text-color_text_sec">{t('cur.empty')}</p>}
                <ul className="space-y-3">
                    {rows?.map((r) => {
                        const open = r.status === 'SUBMITTED' || r.status === 'IN_QA';
                        return (
                            <li key={r.id} className="rounded-lg border border-border_detail bg-color_main p-3">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <p className="font-semibold text-color_text">
                                        {r.title} <span className="font-normal text-color_text_sec">· {r.studioName}</span>
                                    </p>
                                    <p className={`text-sm ${r.waitingDays > QA_WORKING_DAYS ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-color_text_sec'}`}>
                                        {date(r.submittedAt)}
                                        {open && ` · ${t('stq.waitingDays', { n: r.waitingDays })}`}
                                    </p>
                                </div>
                                <p className="mt-1 text-sm text-color_text_sec">
                                    {t(`play.category.${r.category}` as TranslationKey)} · {r.ageRating === 'ALL' ? t('cur.ageAll') : r.ageRating} ·{' '}
                                    {r.primarySkill ? t(`skill.${r.primarySkill}` as TranslationKey) : t('cur.noSkill')} · {t(`studio.orient.${r.orientation}` as TranslationKey)} · SDK{' '}
                                    {r.usesSdk ? '✓' : '—'}
                                    {r.resubmitCount > 0 && ` · ${t('stq.resubmits', { n: r.resubmitCount })}`}
                                </p>
                                <div className="mt-2 flex gap-3">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    {r.imageUrl && <img src={r.imageUrl} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
                                    <p className="whitespace-pre-line text-sm text-color_text">{r.description}</p>
                                </div>
                                <a href={r.playUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-block break-all text-sm text-sky-700 underline dark:text-sky-300">
                                    {r.playUrl}
                                </a>
                                {r.gameSlug && (
                                    <a href={`/play/${r.gameSlug}`} target="_blank" rel="noopener noreferrer" className="ml-3 text-sm text-sky-700 underline dark:text-sky-300">
                                        {t('stq.inArcade')}
                                    </a>
                                )}
                                {r.reviewerNote && (
                                    <p className="mt-2 text-sm text-color_text_sec">
                                        {t('stq.lastNote')}: {r.reviewerNote}
                                    </p>
                                )}
                                {open && (
                                    <div className="mt-3 space-y-2">
                                        <textarea
                                            className={`${field} w-full`}
                                            rows={2}
                                            maxLength={1000}
                                            placeholder={t('stq.notePlaceholderReview')}
                                            value={notes[r.id] ?? ''}
                                            onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                                        />
                                        <div className="flex flex-wrap gap-2">
                                            {ACTIONS.filter((a) => !(a === 'take' && r.status !== 'SUBMITTED')).map((a) => (
                                                <button key={a} type="button" className={btn} disabled={busy === r.id} onClick={() => void review(r, a)}>
                                                    {t(`stq.action.${a}` as TranslationKey)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
}
