'use client';

/**
 * Admin · G6: studios that are suspended, why, and a way back. A studio left without an owner
 * needs a new one (an adult account, by username); nothing was deleted, so its games return.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { api } from '@/src/app/[lang]/friends/friends-shared';
import { fill, useStudioCopy } from '@/src/app/[lang]/studio/copy';
import type { SuspendedStudioView } from '@/src/lib/studio/members';

const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';
const field = 'min-h-11 w-full rounded-lg border border-border_detail bg-color_main px-3 py-2 text-base text-color_text sm:max-w-xs';

export function SuspendedStudios() {
    const c = useStudioCopy();
    const [rows, setRows] = useState<SuspendedStudioView[] | null>(null);
    const load = useCallback(async () => {
        const r = await api<{ studios: SuspendedStudioView[] }>('/api/admin/studio/studios').catch(() => null);
        setRows(r?.ok ? r.data.studios : []);
    }, []);
    useEffect(() => {
        void load();
    }, [load]);

    return (
        <section aria-labelledby="ad-suspended" className="space-y-3">
            <h2 id="ad-suspended" className="text-lg font-semibold text-color_text">{c.adSuspendedTitle}</h2>
            {rows?.length === 0 && <p className="text-sm text-color_text_sec">{c.adSuspendedNone}</p>}
            <ul className="space-y-3">
                {rows?.map((s) => <Item key={s.id} studio={s} onChange={() => void load()} />)}
            </ul>
        </section>
    );
}

function Item({ studio: s, onChange }: { studio: SuspendedStudioView; onChange: () => void }) {
    const c = useStudioCopy();
    const { locale, t } = useLanguage();
    const [owner, setOwner] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const needsOwner = s.owners === 0;

    async function restore(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setMessage(null);
        const r = await api<{ error?: string }>(`/api/admin/studio/studios/${s.id}`, { method: 'POST', body: JSON.stringify({ owner: owner.trim() }) });
        setBusy(false);
        if (r.ok) {
            setMessage(c.adRestored);
            onChange();
            return;
        }
        const code = r.data.error as keyof typeof c.adErr | undefined;
        setMessage(code && code in c.adErr ? c.adErr[code] : t('studio.err.generic'));
        if (code === 'bad_state') onChange();
    }

    return (
        <li className="rounded-lg border border-border_detail bg-color_main p-3">
            <p className="font-medium text-color_text">{s.name}</p>
            <p className="text-sm text-color_text_sec">
                {c.adReason[s.reason]} · {fill(c.adSuspendedMeta, { members: s.members, games: s.games, date: new Date(s.suspendedAt).toLocaleDateString(locale) })}
            </p>
            <form onSubmit={restore} className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
                {needsOwner && (
                    <label className="block text-sm text-color_text sm:flex-1">
                        {c.adHeir}
                        <input className={`${field} mt-1 block`} value={owner} onChange={(e) => setOwner(e.target.value)} maxLength={40} required autoComplete="off" />
                        <span className="mt-1 block text-[13px] text-color_text_sec">{c.adHeirHint}</span>
                    </label>
                )}
                <button type="submit" className={btn} disabled={busy}>{c.adRestore}</button>
            </form>
            {message && <p role="status" className="mt-2 text-sm text-color_text">{message}</p>}
        </li>
    );
}
