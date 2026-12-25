'use client';

/** Admin · copyright claims: the most urgent first, with the Decree 17/2023 clock and who to write to. */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { fill, useStudioCopy } from '@/src/app/[lang]/studio/copy';
import { CLAIM_ACTIONS, type ClaimAction, type ClaimStatus } from '@/src/lib/copyright/rules';

interface Claim {
    id: string;
    gameSlug: string;
    gameTitle: string;
    claimantKind: 'INDIVIDUAL' | 'COMPANY';
    claimantName: string;
    claimantId: string | null;
    address: string;
    email: string;
    phone: string;
    work: string;
    ownership: string;
    infringement: string;
    evidenceUrl: string | null;
    signerName: string;
    status: ClaimStatus;
    receivedAt: string;
    counterText: string | null;
    counterUrl: string | null;
    counterSigner: string | null;
    note: string | null;
    actBy: string | null;
    daysLeft: number;
    studio: { name: string; contactEmail: string } | null;
}

const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';
const link = 'inline-flex min-h-11 items-center text-sm text-sky-700 underline dark:text-sky-300';

/** Steps that make sense for a claim in this state; the server has the last word. */
function actionsFor(r: Claim): ClaimAction[] {
    if (r.status === 'RECEIVED') return ['hide', 'reject', 'order'];
    if (r.status === 'HIDDEN') return CLAIM_ACTIONS.filter((a) => a === 'restore' || a === 'order' || (a === 'remove' && !r.counterText));
    return r.status === 'REMOVED' ? [] : ['order'];
}

export function ClaimsSection() {
    const { locale } = useLanguage();
    const c = useStudioCopy();
    const [closed, setClosed] = useState(false);
    const [rows, setRows] = useState<Claim[] | null>(null);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [error, setError] = useState<{ id: string; text: string } | null>(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        const res = await fetch(`/api/admin/copyright${closed ? '?closed=1' : ''}`, { cache: 'no-store' }).catch(() => null);
        setRows(res?.ok ? ((await res.json()) as { rows: Claim[] }).rows : []);
    }, [closed]);
    useEffect(() => {
        void load();
    }, [load]);

    const when = (iso: string) => new Date(iso).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    async function act(r: Claim, action: ClaimAction) {
        if (action === 'order' && !window.confirm(c.adorderConfirm)) return;
        setBusy(true);
        setError(null);
        const res = await fetch(`/api/admin/copyright/${r.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, note: notes[r.id] ?? '' }),
        }).catch(() => null);
        setBusy(false);
        if (res?.ok) return void load();
        const code = (await res?.json().catch(() => null))?.error as string | undefined;
        setError({ id: r.id, text: code === 'note_required' || code === 'too_early' || code === 'has_objection' ? c[`aderr_${code}`] : c.aderr_other });
    }

    const mail = (to: string, r: Claim, body: string) => `mailto:${to}?subject=${encodeURIComponent(`Game9K · ${c.adTitle} ${r.id.slice(0, 8)} · ${r.gameTitle}`)}&body=${encodeURIComponent(body)}`;

    return (
        <section aria-labelledby="claims-title" className="space-y-3">
            <h2 id="claims-title" className="text-lg font-semibold text-color_text">
                {c.adTitle}
            </h2>
            <div className="flex gap-2">
                {[false, true].map((v) => (
                    <button
                        key={String(v)}
                        type="button"
                        aria-pressed={closed === v}
                        onClick={() => setClosed(v)}
                        className={`min-h-11 rounded-full border px-4 text-sm font-medium ${closed === v ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                    >
                        {v ? c.adClosed : c.adOpen}
                    </button>
                ))}
            </div>
            {rows?.length === 0 && <p className="text-sm text-color_text_sec">{c.adEmpty}</p>}
            <ul className="space-y-3">
                {rows?.map((r) => {
                    const overdue = r.actBy !== null && new Date(r.actBy) < new Date();
                    const actions = actionsFor(r);
                    return (
                        <li key={r.id} className="space-y-2 rounded-lg border border-border_detail bg-color_main p-3 text-sm text-color_text">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <a href={`/play/${r.gameSlug}`} target="_blank" rel="noopener noreferrer" className="text-base font-semibold underline">
                                    {r.gameTitle}
                                </a>
                                <span className={overdue ? 'font-semibold text-red-600' : 'text-color_text_sec'}>
                                    {c[`ad${r.status}`]}
                                    {r.actBy && ` · ${overdue ? c.adOverdue : c.adActBy} ${when(r.actBy)}`}
                                    {r.status === 'HIDDEN' && !r.actBy && ` · ${fill(c.adWaiting, { n: r.daysLeft })}`}
                                </span>
                            </div>
                            <p>
                                <b>{r.claimantName}</b> ({c[r.claimantKind]}) · {r.address} · {r.email} · {r.phone}
                                {r.claimantId && ` · ${r.claimantId}`}
                            </p>
                            {!r.claimantId && <p className="text-amber-700 dark:text-amber-300">{c.adNoId}</p>}
                            <Line k={c.claimWork} v={r.work} />
                            <Line k={c.claimOwnership} v={r.ownership} />
                            <Line k={c.claimWhat} v={r.infringement} />
                            <p>
                                {c.declSigned} {r.signerName} · {when(r.receivedAt)}
                            </p>
                            {r.counterText && (
                                <div className="rounded-lg border border-sky-500/40 bg-sky-500/10 p-2">
                                    <Line k={`${c.adCounter} (${r.counterSigner})`} v={r.counterText} />
                                    {r.counterUrl && (
                                        <a href={r.counterUrl} target="_blank" rel="noopener noreferrer nofollow" className={link}>
                                            {c.claimEvidence}
                                        </a>
                                    )}
                                </div>
                            )}
                            {r.note && <p className="whitespace-pre-line text-color_text_sec">{r.note}</p>}
                            <div className="flex flex-wrap gap-x-4">
                                {r.evidenceUrl && (
                                    <a href={r.evidenceUrl} target="_blank" rel="noopener noreferrer nofollow" className={link}>
                                        {c.claimEvidence}
                                    </a>
                                )}
                                <a href={mail(r.email, r, r.counterText ? `${c.adCounter}:\n${r.counterText}\n${r.counterUrl ?? ''}` : '')} className={link}>
                                    {c.adMailClaimant}
                                </a>
                                {r.studio && (
                                    <a href={mail(r.studio.contactEmail, r, `${c.claimBy}: ${r.claimantName}\n${c.claimWork}: ${r.work}\n${c.claimOwnership}: ${r.ownership}\n${c.claimWhat}: ${r.infringement}\n${r.evidenceUrl ?? ''}`)} className={link}>
                                        {c.adMailStudio}
                                    </a>
                                )}
                            </div>
                            {actions.length > 0 && (
                                <>
                                    <textarea
                                        className="w-full rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-sm text-color_text"
                                        rows={2}
                                        maxLength={1000}
                                        placeholder={c.adNote}
                                        aria-label={c.adNote}
                                        value={notes[r.id] ?? ''}
                                        onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        {actions.map((a) => (
                                            <button key={a} type="button" className={btn} disabled={busy} onClick={() => void act(r, a)}>
                                                {c[`ad${a}`]}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                            {error?.id === r.id && (
                                <p role="alert" className="text-red-600">
                                    {error.text}
                                </p>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

function Line({ k, v }: { k: string; v: string }) {
    return (
        <p className="whitespace-pre-line break-words">
            <b>{k}:</b> {v}
        </p>
    );
}
