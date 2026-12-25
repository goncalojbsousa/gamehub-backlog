'use client';

/**
 * Doc 115 · "Duyệt game" card: confirm what the studio declared, or declare a Game9K game. Nothing for the
 * other games: nobody can declare for them.
 */
import { useState } from 'react';
import { MadeByFields, MadeBySummary } from '@/src/components/made-by/made-by-fields';
import { useMadeByCopy } from '@/src/components/made-by/use-copy';
import { useLanguage } from '@/src/context/languageContext';
import type { CurationRow } from '@/src/lib/admin/curation';
import { PARTS, sameMadeBy, type MadeByParts } from '@/src/lib/made-by/rules';

const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-40 sm:min-h-9';

export function MadeByAdmin({ row, field }: { row: CurationRow; field: string }) {
    const { t } = useLanguage();
    const c = useMadeByCopy();
    const [saved, setSaved] = useState<{ madeBy: MadeByParts | null; confirmed: boolean }>({ madeBy: row.madeBy ?? null, confirmed: row.madeByConfirmed ?? false });
    const [draft, setDraft] = useState<MadeByParts>(saved.madeBy ?? {});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    if (!row.maker) return null;
    const own = row.maker === 'own';
    const answered = PARTS.some((p) => draft[p]);
    const dirty = own && !sameMadeBy(saved.madeBy, draft);

    async function send(confirmed: boolean) {
        // Taking a confirmation back leaves the saved answers as they are; clearing every part removes them.
        const madeBy = !answered && own ? null : own && confirmed ? draft : saved.madeBy;
        setBusy(true);
        setError(null);
        const res = await fetch(`/api/admin/curation/${encodeURIComponent(row.slug)}/made-by`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ madeBy, confirmed }),
        }).catch(() => null);
        setBusy(false);
        if (res?.ok) return setSaved({ madeBy, confirmed });
        setError(res?.status === 409 ? c.adminChanged : t('cur.error'));
    }

    return (
        <div className="mt-3 space-y-2 border-t border-border_detail pt-3" data-testid="made-by-admin">
            {own ? (
                <fieldset>
                    <legend className="text-sm font-semibold text-color_text">{c.title}</legend>
                    <MadeByFields value={draft} onChange={setDraft} field={field} className="mt-2 grid gap-3 sm:grid-cols-2 [&_label]:text-xs" />
                </fieldset>
            ) : (
                <MadeBySummary value={saved.madeBy} />
            )}
            <div className="flex flex-wrap items-center justify-end gap-3">
                <span role="status" className={`text-sm ${error ? 'text-red-600 dark:text-red-400' : 'text-color_text_sec'}`}>
                    {error ?? (saved.madeBy && !dirty ? (saved.confirmed ? c.adminConfirmed : c.adminWaiting) : '')}
                </span>
                {saved.confirmed && (
                    <button type="button" className={btn} disabled={busy} onClick={() => void send(false)}>
                        {c.adminUndo}
                    </button>
                )}
                {(own ? dirty || (answered && !saved.confirmed) : saved.madeBy && !saved.confirmed) && (
                    <button type="button" className={btn} disabled={busy} onClick={() => void send(!own || answered)}>
                        {own ? c.adminSave : c.adminConfirm}
                    </button>
                )}
            </div>
        </div>
    );
}
