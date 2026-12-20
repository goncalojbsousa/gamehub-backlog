'use client';

/**
 * G7 · Admin: studio notes for players (devlog), reviewed like a game's
 * description before players see them. Oldest first; the automatic check is
 * shown again. "Không đăng" needs a reason the studio reads; a live note can be
 * hidden at any time.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { DEVLOG_MAX, DEVLOG_MAX_LINES, DEVLOG_MIN, type DevlogAction } from '@/src/lib/studio/devlog-rules';
import type { AdminDevlogRow } from '@/src/lib/studio/devlog';

const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';
// Phone first: 16px text (no iOS zoom on focus), smaller from sm up.
const field = 'w-full min-h-11 rounded-lg border border-border_detail bg-color_main px-3 py-2 text-base text-color_text sm:text-sm';

export function DevlogSection() {
    const { t, locale } = useLanguage();
    const [live, setLive] = useState(false);
    const [rows, setRows] = useState<AdminDevlogRow[] | null>(null);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [error, setError] = useState<{ id: string; text: string } | null>(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        const res = await fetch(`/api/admin/studio/devlogs?status=${live ? 'PUBLISHED' : 'PENDING'}`, { cache: 'no-store' }).catch(() => null);
        setRows(res?.ok ? ((await res.json()) as { rows: AdminDevlogRow[] }).rows : []);
    }, [live]);
    useEffect(() => {
        void load();
    }, [load]);

    async function act(id: string, action: DevlogAction) {
        setBusy(true);
        setError(null);
        const res = await fetch(`/api/admin/studio/devlogs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, note: notes[id] ?? '' }),
        }).catch(() => null);
        setBusy(false);
        if (!res?.ok) {
            const code = ((await res?.json().catch(() => ({}))) as { error?: string })?.error;
            setError({ id, text: code === 'note_required' ? t('devlog.admin.note') : t('devlog.admin.failed') });
        }
        void load();
    }

    const date = (iso: string) => new Date(iso).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    return (
        <section aria-labelledby="devlog-admin" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <h2 id="devlog-admin" className="mr-auto text-lg font-semibold text-color_text">
                    {t('devlog.admin.title')}
                </h2>
                <button type="button" className={btn} aria-pressed={!live} onClick={() => setLive(false)}>
                    {t('devlog.admin.queue')}
                </button>
                <button type="button" className={btn} aria-pressed={live} onClick={() => setLive(true)}>
                    {t('devlog.admin.live')}
                </button>
            </div>
            {rows && rows.length === 0 && <p className="text-sm text-color_text_sec">{t('devlog.admin.empty')}</p>}
            {rows?.map((r) => (
                <article key={r.id} className="space-y-2 rounded-lg border border-border_detail p-4">
                    <p className="break-words text-sm text-color_text_sec">
                        <a href={`/play/${r.gameSlug}`} target="_blank" rel="noopener" className="font-semibold text-color_text underline">
                            {r.gameTitle}
                        </a>{' '}
                        · {r.studioName} · {date(r.publishedAt ?? r.createdAt)}
                    </p>
                    <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-color_text">{r.body}</p>
                    {r.problems.length > 0 && (
                        <p className="text-sm text-orange-700 dark:text-orange-300">
                            {t('devlog.admin.flagged')}: {r.problems.map((p) => t(`devlog.problem.${p}` as TranslationKey, { min: DEVLOG_MIN, max: DEVLOG_MAX, lines: DEVLOG_MAX_LINES })).join(' ')}
                        </p>
                    )}
                    <label className="block text-sm font-medium text-color_text">
                        {t('devlog.admin.note')}
                        <input className={`${field} mt-1`} maxLength={300} value={notes[r.id] ?? ''} onChange={(e) => setNotes((all) => ({ ...all, [r.id]: e.target.value }))} />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {r.status === 'PENDING' ? (
                            <>
                                <button type="button" className={btn} disabled={busy} onClick={() => void act(r.id, 'publish')}>
                                    {t('devlog.admin.publish')}
                                </button>
                                <button type="button" className={btn} disabled={busy || (notes[r.id] ?? '').trim().length < 3} onClick={() => void act(r.id, 'reject')}>
                                    {t('devlog.admin.reject')}
                                </button>
                            </>
                        ) : (
                            <button type="button" className={btn} disabled={busy} onClick={() => void act(r.id, 'hide')}>
                                {t('devlog.admin.hide')}
                            </button>
                        )}
                    </div>
                    {error?.id === r.id && (
                        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                            {error.text}
                        </p>
                    )}
                </article>
            ))}
        </section>
    );
}
