'use client';

/**
 * Admin › Khoảnh khắc (doc 48 §3.7): reported moments, oldest first. Each shows only the copy of
 * the moment's data kept with the report (there is never a picture). Handle, dismiss, or handle
 * and block the sender from sending moments for 7 days.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { MomentReportRow } from '@/src/lib/moments/shared';

const btn = 'inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-40';

export function MomentReportsPanel() {
    const { t, locale } = useLanguage();
    const [filter, setFilter] = useState<'pending' | 'all'>('pending');
    const [rows, setRows] = useState<MomentReportRow[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [busy, setBusy] = useState<string | null>(null);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const res = await fetch(`/api/admin/moment-reports?status=${filter}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            setRows(((await res.json()) as { reports: MomentReportRow[] }).reports);
        } catch {
            setFailed(true);
            setRows([]);
        }
    }, [filter]);
    useEffect(() => {
        void load();
    }, [load]);

    const act = async (id: string, status: 'RESOLVED' | 'DISMISSED', blockDays?: number) => {
        setBusy(id);
        await fetch('/api/admin/moment-reports', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status, blockDays }) });
        setBusy(null);
        await load();
    };
    const when = (iso: string) => new Date(iso).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' });

    return (
        <section className="rounded-xl border border-border_detail bg-color_sec p-4 sm:p-6">
            <h2 className="text-xl font-bold text-color_text">{t('moment.adm.tab')}</h2>
            <p className="mt-1 text-sm text-color_text_sec">{t('moment.adm.intro')}</p>
            <div className="mt-3 flex gap-2">
                {(['pending', 'all'] as const).map((f) => (
                    <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`${btn} ${filter === f ? 'bg-color_reverse text-color_main' : ''}`}>
                        {t(f === 'pending' ? 'moment.adm.pending' : 'moment.adm.all')}
                    </button>
                ))}
            </div>
            {failed ? (
                <p role="alert" className="mt-4 text-sm text-red-600">
                    {t('moment.loadError')}{' '}
                    <button type="button" className="underline" onClick={() => void load()}>
                        {t('moment.retry')}
                    </button>
                </p>
            ) : null}
            {rows && !rows.length && !failed ? <p className="mt-4 text-sm text-color_text_sec">{t('moment.adm.empty')}</p> : null}
            <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                {(rows ?? []).map((r) => {
                    const s = r.snapshot as { kind?: string; gameSlug?: string; score?: number | null; note?: string; nickname?: string; sentAt?: string };
                    return (
                        <li key={r.id} className="rounded-lg border border-border_detail bg-color_main p-3">
                            <p className="text-sm font-semibold text-color_text">
                                {t(`moment.reason.${r.reason}` as TranslationKey)} · {r.status}
                            </p>
                            <p className="mt-1 text-sm text-color_text">
                                {s.nickname} · {r.group} · {s.gameSlug} · {s.kind}
                                {s.score !== null && s.score !== undefined ? ` · ${s.score.toLocaleString(locale)}` : ''}
                            </p>
                            {s.note ? <p className="text-sm text-color_text_sec">“{t(`moment.note.${s.note}` as TranslationKey)}”</p> : null}
                            <p className="mt-1 text-xs text-color_text_sec">
                                {when(r.createdAt)} · {t('moment.adm.count', { n: r.reportedCount })}
                                {r.blockedUntil && Date.parse(r.blockedUntil) > Date.now() ? ` · ${t('moment.adm.blocked', { time: when(r.blockedUntil) })}` : ''}
                            </p>
                            {r.status === 'PENDING' ? (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    <button type="button" className={btn} disabled={busy === r.id} onClick={() => void act(r.id, 'RESOLVED')}>
                                        {t('moment.adm.resolve')}
                                    </button>
                                    <button type="button" className={btn} disabled={busy === r.id} onClick={() => void act(r.id, 'RESOLVED', 7)}>
                                        {t('moment.adm.block')}
                                    </button>
                                    <button type="button" className={btn} disabled={busy === r.id} onClick={() => void act(r.id, 'DISMISSED')}>
                                        {t('moment.adm.dismiss')}
                                    </button>
                                </div>
                            ) : null}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
