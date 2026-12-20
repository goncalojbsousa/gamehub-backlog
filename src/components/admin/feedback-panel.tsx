'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useFeedbackCopy } from '@/src/app/[lang]/feedback/copy';
import { FEEDBACK_STATUSES, type FeedbackStatus } from '@/src/lib/feedback/rules';

type Item = {
    id: string;
    kind: 'LIKE' | 'PROBLEM' | 'IDEA';
    message: string;
    page: string | null;
    lang: string | null;
    device: string | null;
    status: FeedbackStatus;
    createdAt: string;
    signedIn: boolean;
};

/** Admin › Góp ý: the latest 100, newest first; mark read or done. The text is never edited. */
export function FeedbackPanel() {
    const { t, locale } = useLanguage();
    const c = useFeedbackCopy();
    const [filter, setFilter] = useState<FeedbackStatus | 'ALL'>('NEW');
    const [items, setItems] = useState<Item[] | null>(null);
    const [counts, setCounts] = useState<Partial<Record<FeedbackStatus, number>>>({});
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const res = await fetch(`/api/admin/feedback${filter === 'ALL' ? '' : `?status=${filter}`}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { items: Item[]; counts: Partial<Record<FeedbackStatus, number>> };
            setItems(data.items);
            setCounts(data.counts);
        } catch {
            setFailed(true);
            setItems([]);
        }
    }, [filter]);

    useEffect(() => {
        void load();
    }, [load]);

    async function mark(id: string, status: FeedbackStatus) {
        const res = await fetch('/api/admin/feedback', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
        if (res.ok) void load();
    }

    const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
    const tabs: (FeedbackStatus | 'ALL')[] = [...FEEDBACK_STATUSES, 'ALL'];

    return (
        <div>
            <div className="flex flex-wrap gap-2">
                {tabs.map((s) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => setFilter(s)}
                        className={`min-h-11 rounded-full border px-4 text-sm font-medium ${filter === s ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                    >
                        {s === 'ALL' ? c.adm_all : c[`adm_status_${s}`]} ({s === 'ALL' ? total : counts[s] ?? 0})
                    </button>
                ))}
            </div>

            {failed ? <p className="mt-6 text-red-600 dark:text-red-400">{t('err.generic')}</p> : null}
            {items && items.length === 0 && !failed ? <p className="mt-6 text-color_text_sec">{c.adm_empty}</p> : null}

            <ul className="mt-6 space-y-3">
                {items?.map((f) => (
                    <li key={f.id} className="rounded-lg border border-border_detail bg-background p-4">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-color_text_sec">
                            <span className="font-semibold text-color_text">{c[`kind_${f.kind}`]}</span>
                            <time dateTime={f.createdAt}>{new Date(f.createdAt).toLocaleString(locale)}</time>
                            {f.page ? <a href={f.page} className="text-color_accent hover:underline break-all">{f.page}</a> : null}
                            <span>{[f.device, f.lang].filter(Boolean).join(' · ')}</span>
                            <span>{f.signedIn ? c.adm_account : c.adm_guest}</span>
                            <span>{c[`adm_status_${f.status}`]}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words text-color_text">{f.message}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {f.status === 'NEW' ? (
                                <button type="button" onClick={() => mark(f.id, 'READ')} className="min-h-11 rounded-lg border border-border_detail px-3 text-sm text-color_text hover:bg-color_hover">{c.adm_markRead}</button>
                            ) : null}
                            {f.status !== 'DONE' ? (
                                <button type="button" onClick={() => mark(f.id, 'DONE')} className="min-h-11 rounded-lg border border-border_detail px-3 text-sm text-color_text hover:bg-color_hover">{c.adm_markDone}</button>
                            ) : null}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
