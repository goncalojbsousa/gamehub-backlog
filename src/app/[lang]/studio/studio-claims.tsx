'use client';

import { useState } from 'react';
import type { StudioClaimView } from '@/src/lib/studio/server';
import { api, input, primary, useStudioError } from './studio-shared';
import { fill, useStudioCopy } from './copy';

/** Copyright claims on the studio's games, and its one signed objection to each. */
export function StudioClaims({ claims, onChange }: { claims: StudioClaimView[]; onChange: () => void }) {
    const c = useStudioCopy();
    if (!claims.length) return null;
    return (
        <section className="mt-5 border-t border-border_detail pt-4">
            <h3 className="text-lg font-semibold text-color_text">{c.claimsTitle}</h3>
            <ul className="mt-2 space-y-4">
                {claims.map((x) => (
                    <li key={x.id} className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-color_text">
                        <p className="font-semibold">{x.gameTitle}</p>
                        <p className="mt-1">
                            {x.status === 'HIDDEN' ? (x.canObject ? fill(c.claimHIDDEN, { n: x.daysLeft }) : c.claimSENT) : x.status === 'RESTORED' ? c.claimRESTORED : c.claimREMOVED}
                        </p>
                        {x.note && x.status !== 'HIDDEN' && <p className="mt-1 whitespace-pre-line">{x.note}</p>}
                        <dl className="mt-2 space-y-1">
                            <Row k={c.claimBy} v={x.claimantName} />
                            <Row k={c.claimWork} v={x.work} />
                            <Row k={c.claimOwnership} v={x.ownership} />
                            <Row k={c.claimWhat} v={x.infringement} />
                        </dl>
                        {x.evidenceUrl && (
                            <a href={x.evidenceUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center underline">
                                {c.claimEvidence}
                            </a>
                        )}
                        {x.canObject && <Objection id={x.id} onSent={onChange} />}
                    </li>
                ))}
            </ul>
        </section>
    );
}

function Row({ k, v }: { k: string; v: string }) {
    return (
        <div>
            <dt className="inline font-medium">{k}: </dt>
            <dd className="inline whitespace-pre-line break-words">{v}</dd>
        </div>
    );
}

function Objection({ id, onSent }: { id: string; onSent: () => void }) {
    const c = useStudioCopy();
    const errorText = useStudioError();
    const [form, setForm] = useState({ text: '', evidenceUrl: '', signerName: '', truthful: false });
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function send(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        const r = await api<{ error?: string }>(`/api/studio/claims/${id}`, { method: 'PUT', body: JSON.stringify(form) });
        setBusy(false);
        if (r.ok) onSent();
        else setError(errorText(r.data.error));
    }

    return (
        <form onSubmit={send} className="mt-3 space-y-3">
            <label className="block font-medium">
                {c.objectText}
                <textarea className={`${input} mt-1 min-h-28`} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} minLength={20} maxLength={2000} required />
            </label>
            <label className="block font-medium">
                {c.evidenceUrl}
                <input type="url" className={`${input} mt-1`} value={form.evidenceUrl} onChange={(e) => setForm({ ...form, evidenceUrl: e.target.value })} pattern="https://.+" placeholder="https://" maxLength={500} />
            </label>
            <label className="block font-medium">
                {c.signerName}
                <input className={`${input} mt-1`} value={form.signerName} onChange={(e) => setForm({ ...form, signerName: e.target.value })} autoComplete="name" minLength={2} maxLength={120} required />
            </label>
            <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" checked={form.truthful} onChange={(e) => setForm({ ...form, truthful: e.target.checked })} className="h-5 w-5 shrink-0" required />
                {c.objectTrue}
            </label>
            <button type="submit" className={`${primary} min-h-11`} disabled={busy}>
                {c.objectSend}
            </button>
            {error && (
                <p role="alert" className="text-red-600">
                    {error}
                </p>
            )}
        </form>
    );
}
