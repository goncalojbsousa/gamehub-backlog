'use client';

/**
 * E5 · "Duyệt game": the admin queue over GameCuration. Each card edits one
 * game's shelf, age rating, skills and panel score P; taking a game off the
 * shelf needs a reason, kept for the admin team and the audit log.
 */

import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { AGE_RATINGS, SHELVES, needsReason, type CurationRow, type Shelf } from '@/src/lib/admin/curation';
import { MadeByAdmin } from './made-by-admin';
import { SKILLS } from '@/src/lib/player/skillMeta';

interface Queue {
    rows: CurationRow[];
    total: number;
    page: number;
    pageSize: number;
    counts: Record<string, number>;
    computedOn: string | null;
}

type Draft = Pick<CurationRow, 'shelf' | 'ageRating' | 'primarySkill' | 'secondarySkill' | 'panelScore' | 'hiddenReason'>;
type SaveState = 'idle' | 'saving' | 'saved' | 'error' | 'reason';

const draftOf = (r: CurationRow): Draft => ({
    shelf: r.shelf,
    ageRating: r.ageRating,
    primarySkill: r.primarySkill,
    secondarySkill: r.secondarySkill,
    panelScore: r.panelScore,
    hiddenReason: r.hiddenReason,
});

export function CurationPanel() {
    const { t } = useLanguage();
    const [shelf, setShelf] = useState<string>('TRIAL');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [data, setData] = useState<Queue | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setFailed(false);
        const qs = new URLSearchParams({ shelf, q: query, page: String(page) });
        const handle = setTimeout(() => {
            fetch(`/api/admin/curation?${qs}`, { cache: 'no-store', credentials: 'same-origin' })
                .then((res) => (res.ok ? (res.json() as Promise<Queue>) : Promise.reject(new Error(String(res.status)))))
                .then((next) => !cancelled && setData(next))
                .catch(() => !cancelled && setFailed(true));
        }, 250);
        return () => {
            cancelled = true;
            clearTimeout(handle);
        };
    }, [shelf, query, page]);

    const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
    const field = 'rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-sm text-color_text';

    return (
        <div className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
                {[...SHELVES, 'ALL'].map((s) => (
                    <button
                        key={s}
                        type="button"
                        aria-pressed={shelf === s}
                        onClick={() => {
                            setShelf(s);
                            setPage(1);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                            shelf === s ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'
                        }`}
                    >
                        {s === 'ALL' ? t('cur.all') : t(`cur.shelf.${s}` as TranslationKey)}
                        {s !== 'ALL' && data?.counts[s] !== undefined ? <span className="ms-1 opacity-70">{data.counts[s]}</span> : null}
                    </button>
                ))}
                <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setPage(1);
                    }}
                    placeholder={t('cur.search')}
                    aria-label={t('cur.search')}
                    className={`${field} ms-auto min-w-[12rem] flex-1 sm:flex-none`}
                />
            </div>
            {data?.computedOn ? <p className="text-xs text-color_text_sec">{t('cur.snapshot', { date: data.computedOn })}</p> : null}

            {failed ? <p className="text-color_text_sec">{t('cur.loadError')}</p> : null}
            {!data && !failed ? <div className="h-64 animate-pulse rounded-lg bg-color_hover" aria-busy="true" /> : null}
            {data && data.rows.length === 0 ? <p className="text-color_text_sec">{t('cur.empty')}</p> : null}

            <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {data?.rows.map((row) => <CurationCard key={row.slug} row={row} field={field} />)}
            </ul>

            {data && pages > 1 ? (
                <nav className="flex items-center justify-center gap-3 text-sm text-color_text" aria-label={t('cur.page', { page, pages })}>
                    <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-border_detail px-3 py-1.5 disabled:opacity-40">
                        {t('cur.prev')}
                    </button>
                    <span>{t('cur.page', { page, pages })}</span>
                    <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-border_detail px-3 py-1.5 disabled:opacity-40">
                        {t('cur.next')}
                    </button>
                </nav>
            ) : null}
        </div>
    );
}

function CurationCard({ row, field }: { row: CurationRow; field: string }) {
    const { t, locale } = useLanguage();
    const [saved, setSaved] = useState<Draft>(() => draftOf(row));
    const [draft, setDraft] = useState<Draft>(() => draftOf(row));
    const [state, setState] = useState<SaveState>('idle');
    const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
    const offShelf = draft.shelf === 'HIDDEN' || draft.shelf === 'REMOVED';
    const set = (patch: Partial<Draft>) => {
        setDraft((d) => ({ ...d, ...patch }));
        setState('idle');
    };

    const save = useCallback(async () => {
        if (needsReason(draft.shelf as Shelf, draft.hiddenReason)) {
            setState('reason');
            return;
        }
        const patch = Object.fromEntries(
            (Object.keys(draft) as (keyof Draft)[]).filter((k) => draft[k] !== saved[k]).map((k) => [k, draft[k]]),
        );
        if (offShelf) patch.hiddenReason = draft.hiddenReason;
        setState('saving');
        const res = await fetch(`/api/admin/curation/${encodeURIComponent(row.slug)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(patch),
        }).catch(() => null);
        if (res?.ok) {
            setSaved(draft);
            setState('saved');
        } else {
            setState('error');
        }
    }, [draft, saved, offShelf, row.slug]);

    const label = 'text-xs font-medium text-color_text_sec';
    return (
        <li className="rounded-xl border border-border_detail bg-color_main p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/play/${row.slug}`} target="_blank" className="font-semibold text-color_text hover:underline">
                    {row.title}
                </Link>
                <span className="text-xs tabular-nums text-color_text_sec">
                    Q {row.q ?? '–'} · T {row.t ?? '–'} · {t('cur.sessions', { n: row.sessions })}
                </span>
            </div>
            {row.advice && (
                <p className="mt-1 text-xs text-color_text_sec">
                    <span className="font-semibold text-color_text">{t('cur.studioGame')}</span>
                    {row.studioTrialEndsAt && <> · {t('cur.trialEnds', { date: new Date(row.studioTrialEndsAt).toLocaleDateString(locale) })}</>} ·{' '}
                    {t(`sg.advice.${row.advice}` as TranslationKey)}
                </p>
            )}
            {row.outside ? <p className="mt-1 text-xs text-color_text_sec">{t('cur.outside')}</p> : null}
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="flex flex-col gap-1">
                    <span className={label}>{t('cur.colShelf')}</span>
                    <select value={draft.shelf} onChange={(e) => set({ shelf: e.target.value })} className={field}>
                        {SHELVES.map((s) => (
                            <option key={s} value={s}>{t(`cur.shelf.${s}` as TranslationKey)}</option>
                        ))}
                    </select>
                </label>
                <label className="flex flex-col gap-1">
                    <span className={label}>{t('cur.colAge')}</span>
                    <select value={draft.ageRating} onChange={(e) => set({ ageRating: e.target.value })} className={field}>
                        {AGE_RATINGS.map((a) => (
                            <option key={a} value={a}>{a === 'ALL' ? t('cur.ageAll') : a}</option>
                        ))}
                    </select>
                </label>
                {(['primarySkill', 'secondarySkill'] as const).map((k) => (
                    <label key={k} className="flex flex-col gap-1">
                        <span className={label}>{t(k === 'primarySkill' ? 'cur.colSkill1' : 'cur.colSkill2')}</span>
                        <select value={draft[k] ?? ''} onChange={(e) => set({ [k]: e.target.value || null })} className={field}>
                            <option value="">{t('cur.noSkill')}</option>
                            {SKILLS.map((s) => (
                                <option key={s} value={s}>{t(`skill.${s}` as TranslationKey)}</option>
                            ))}
                        </select>
                    </label>
                ))}
                <label className="flex flex-col gap-1">
                    <span className={label}>{t('cur.colPanel')}</span>
                    <input
                        type="number"
                        min={0}
                        max={100}
                        inputMode="numeric"
                        value={draft.panelScore ?? ''}
                        onChange={(e) => {
                            const v = e.target.value === '' ? null : Math.max(0, Math.min(100, Math.round(Number(e.target.value))));
                            set({ panelScore: v !== null && Number.isFinite(v) ? v : null });
                        }}
                        className={field}
                    />
                </label>
                {offShelf ? (
                    <label className="col-span-2 flex flex-col gap-1 sm:col-span-3">
                        <span className={label}>{t('cur.reason')}</span>
                        <input
                            type="text"
                            maxLength={200}
                            value={draft.hiddenReason ?? ''}
                            onChange={(e) => set({ hiddenReason: e.target.value })}
                            className={field}
                        />
                    </label>
                ) : null}
            </div>
            <div className="mt-3 flex items-center justify-end gap-3">
                <span role="status" className={`text-sm ${state === 'error' || state === 'reason' ? 'text-red-600 dark:text-red-400' : 'text-color_text_sec'}`}>
                    {state === 'saved' ? t('cur.saved') : state === 'error' ? t('cur.error') : state === 'reason' ? t('cur.reasonRequired') : ''}
                </span>
                <button
                    type="button"
                    disabled={!dirty || state === 'saving'}
                    onClick={() => void save()}
                    className="rounded-lg bg-color_reverse_sec px-4 py-1.5 text-sm font-medium text-color_main disabled:opacity-40"
                >
                    {t('cur.save')}
                </button>
            </div>
            <MadeByAdmin row={row} field={field} />
        </li>
    );
}
