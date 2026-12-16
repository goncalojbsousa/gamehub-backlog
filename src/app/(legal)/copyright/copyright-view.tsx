'use client';

/** `/copyright`: the takedown procedure Decree 17/2023 asks a portal to publish, and the form that starts it. No account needed. */

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { fill, useStudioCopy } from '@/src/app/studio/copy';
import { api, card, input, primary } from '@/src/app/studio/studio-shared';
import { SIGNER_KINDS } from '@/src/lib/studio/declaration';

const EMPTY = {
    claimantKind: 'INDIVIDUAL' as (typeof SIGNER_KINDS)[number],
    claimantName: '',
    claimantId: '',
    address: '',
    email: '',
    phone: '',
    work: '',
    ownership: '',
    infringement: '',
    evidenceUrl: '',
    signerName: '',
    truthful: false,
    website: '',
};

export function CopyrightView({ phone }: { phone: string | null }) {
    const c = useStudioCopy();
    const given = useSearchParams().get('game') ?? '';
    const [form, setForm] = useState({ ...EMPTY, game: given });
    const [bad, setBad] = useState<string[]>([]);
    const [message, setMessage] = useState<string | null>(null);
    const [done, setDone] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const field = (key: keyof typeof form) => ({
        value: form[key] as string,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
        'aria-invalid': bad.includes(key),
        className: `${input} mt-1 ${bad.includes(key) ? 'border-red-600' : ''}`,
    });
    const label = 'block text-sm font-medium text-color_text';
    const hint = 'mt-1 block text-xs font-normal text-color_text_sec';

    async function send(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setMessage(null);
        setBad([]);
        const r = await api<{ id?: string; error?: string; fields?: string[] }>('/api/copyright', { method: 'POST', body: JSON.stringify(form) });
        setBusy(false);
        if (r.ok && r.data.id) return setDone(r.data.id.slice(0, 8));
        setBad(r.data.fields ?? []);
        setMessage(r.data.error === 'game' ? c.crErrGame : r.data.error === 'limit' ? c.crErrLimit : r.data.error === 'input' ? c.crErrInput : c.aderr_other);
    }

    return (
        <div className="container mx-auto max-w-2xl px-4 py-6">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.crTitle}</h1>
            <p className="mt-2 text-color_text_sec">{c.crLead}</p>

            <section className={`${card} mt-6`}>
                <h2 className="font-semibold text-color_text">{c.crHow}</h2>
                <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-color_text">
                    {c.crSteps.map((s) => (
                        <li key={s}>{s}</li>
                    ))}
                </ol>
                <p className="mt-3 text-xs text-color_text_sec">{c.crBasis}</p>
                <p className="mt-2 text-sm text-color_text">
                    {c.crContact}:{' '}
                    <a href="mailto:admin@game9k.com" className="font-medium text-color_accent underline underline-offset-4">
                        admin@game9k.com
                    </a>
                    {phone ? ` · ${phone}` : ''}
                </p>
            </section>

            {done ? (
                <p role="status" className={`${card} mt-6 text-color_text`}>
                    {fill(c.crDone, { id: done })}
                </p>
            ) : (
                <form onSubmit={send} className={`${card} mt-6 space-y-4`}>
                    <label className={label}>
                        {c.crGame}
                        <input {...field('game')} placeholder="https://game9k.com/play/…" maxLength={300} required />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={label}>
                            {c.crClaimant}
                            <select className={`${input} mt-1`} value={form.claimantKind} onChange={(e) => setForm({ ...form, claimantKind: e.target.value as typeof form.claimantKind })}>
                                {SIGNER_KINDS.map((k) => (
                                    <option key={k} value={k}>
                                        {c[k]}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={label}>
                            {c.crName}
                            <input {...field('claimantName')} minLength={2} maxLength={120} required />
                        </label>
                        <label className={label}>
                            {c.crEmail}
                            <input type="email" autoComplete="email" {...field('email')} maxLength={255} required />
                        </label>
                        <label className={label}>
                            {c.crPhone}
                            <input type="tel" autoComplete="tel" {...field('phone')} minLength={8} maxLength={30} required />
                        </label>
                    </div>
                    <label className={label}>
                        {c.crAddress}
                        <input autoComplete="street-address" {...field('address')} minLength={5} maxLength={200} required />
                    </label>
                    <label className={label}>
                        {c.crId}
                        <input autoComplete="off" {...field('claimantId')} maxLength={40} />
                        <span className={hint}>{c.crIdHint}</span>
                    </label>
                    <label className={label}>
                        {c.crWork}
                        <textarea rows={2} {...field('work')} minLength={2} maxLength={500} required />
                        <span className={hint}>{c.crWorkHint}</span>
                    </label>
                    <label className={label}>
                        {c.crOwnership}
                        <textarea rows={3} {...field('ownership')} minLength={10} maxLength={1000} required />
                    </label>
                    <label className={label}>
                        {c.crInfringement}
                        <textarea rows={4} {...field('infringement')} minLength={10} maxLength={2000} required />
                    </label>
                    <label className={label}>
                        {c.evidenceUrl}
                        <input type="url" inputMode="url" {...field('evidenceUrl')} pattern="https://.+" placeholder="https://" maxLength={500} />
                    </label>
                    <label className={label}>
                        {c.crSigner}
                        <input autoComplete="name" {...field('signerName')} minLength={2} maxLength={120} required />
                    </label>
                    {/* Hidden from people; bots fill it in. */}
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hidden" />
                    <label className="flex min-h-11 items-center gap-3 text-sm text-color_text">
                        <input type="checkbox" checked={form.truthful} onChange={(e) => setForm({ ...form, truthful: e.target.checked })} className="h-5 w-5 shrink-0" required />
                        {c.crTruth}
                    </label>
                    <p className="text-xs text-color_text_sec">{c.crShared}</p>
                    <button type="submit" className={`${primary} min-h-11`} disabled={busy}>
                        {c.crSend}
                    </button>
                    {message && (
                        <p role="alert" className="text-sm text-red-600">
                            {message}
                        </p>
                    )}
                </form>
            )}
        </div>
    );
}
