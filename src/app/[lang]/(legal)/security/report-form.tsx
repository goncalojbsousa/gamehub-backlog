'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { DESCRIPTION_MIN, REPORT_MAX, TRAP, type SecurityReport } from '@/src/lib/security-report/rules';
import type { SecurityFormCopy } from './form-copy';

const EMPTY: SecurityReport = { description: '', steps: '', address: '', email: '', credit: '' };
const FIELD = 'mt-1 w-full rounded-lg border border-border_detail bg-background px-3 py-2.5 text-base text-color_text focus:border-color_accent focus:outline-none aria-[invalid=true]:border-red-600';
const BUTTON = 'inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-color_reverse px-6 font-semibold text-color_main hover:opacity-90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent sm:w-auto';

/** The report form: posts to our own API only. The words come from the server in one language. */
export function ReportForm({ c, contact }: { c: SecurityFormCopy; contact: string }) {
    const ids = useId();
    const [form, setForm] = useState(EMPTY);
    const [bad, setBad] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState<string | null>(null);
    const trap = useRef<HTMLInputElement>(null);

    function refuse(message: string, fields: string[] = []) {
        setError(message);
        setBad(fields);
        if (fields[0]) document.getElementById(`${ids}-${fields[0]}`)?.focus();
    }

    async function send(e: FormEvent) {
        e.preventDefault();
        if (busy) return;
        if (form.description.trim().length < DESCRIPTION_MIN) return refuse(c.errDescription, ['description']);
        setBusy(true);
        setError(null);
        setBad([]);
        try {
            const res = await fetch('/api/security-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, [TRAP]: trap.current?.value ?? '' }),
            });
            const data = (await res.json().catch(() => ({}))) as { id?: string; fields?: string[] };
            if (res.ok && data.id) {
                setDone(data.id);
                setForm(EMPTY);
            } else if (res.status === 400 && data.fields?.length) {
                refuse(data.fields[0] === 'email' ? c.errEmail : c.errDescription, data.fields);
            } else refuse(res.status === 429 ? c.errLimit : c.errSend);
        } catch {
            refuse(c.errSend);
        }
        setBusy(false);
    }

    const field = (key: keyof SecurityReport) => ({
        id: `${ids}-${key}`,
        value: form[key],
        maxLength: REPORT_MAX[key],
        'aria-invalid': bad.includes(key),
        className: FIELD,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
    });
    const label = (key: keyof SecurityReport, text: string, optional = true) => (
        <label htmlFor={`${ids}-${key}`} className="block font-medium">
            {text} {optional && <span className="text-sm font-normal text-color_text_sec">({c.optional})</span>}
        </label>
    );

    if (done) {
        return (
            <div role="status">
                <h3 className="font-semibold">{c.doneTitle}</h3>
                <p className="mt-2 leading-relaxed">{c.doneText.replace('{id}', done)}</p>
                <button type="button" onClick={() => setDone(null)} className={`${BUTTON} mt-4`}>{c.again}</button>
            </div>
        );
    }
    return (
        <form onSubmit={send} noValidate data-clarity-mask="true" className="space-y-4">
            <div>
                {label('description', c.description, false)}
                <textarea rows={4} required {...field('description')} />
            </div>
            <div>
                {label('steps', c.steps)}
                <textarea rows={3} {...field('steps')} />
            </div>
            <div>
                {label('address', c.address)}
                <input type="text" inputMode="url" dir="ltr" autoCapitalize="none" autoComplete="off" placeholder="https://game9k.com/…" {...field('address')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    {label('email', c.email)}
                    <input type="email" dir="ltr" autoComplete="email" aria-describedby={`${ids}-email-hint`} {...field('email')} />
                    <p id={`${ids}-email-hint`} className="mt-1 text-sm text-color_text_sec">{c.emailHint}</p>
                </div>
                <div>
                    {label('credit', c.credit)}
                    <input type="text" autoComplete="off" aria-describedby={`${ids}-credit-hint`} {...field('credit')} />
                    <p id={`${ids}-credit-hint`} className="mt-1 text-sm text-color_text_sec">{c.creditHint}</p>
                </div>
            </div>
            {/* Hidden from people and screen readers; a bot fills it in. */}
            <input ref={trap} type="text" name={TRAP} tabIndex={-1} autoComplete="off" aria-hidden="true" data-1p-ignore data-lpignore="true" className="hidden" />
            <p className="text-sm leading-relaxed text-color_text_sec">{c.privacy}</p>
            {error && (
                <p role="alert" className="text-red-600 dark:text-red-400">
                    {error}
                    {error === c.errSend || error === c.errLimit ? (
                        <>
                            {' '}
                            <a href={`mailto:${contact}?subject=Game9K%20security%20report`} dir="ltr" className="font-medium underline underline-offset-4">{contact}</a>
                        </>
                    ) : null}
                </p>
            )}
            <button type="submit" disabled={busy} className={BUTTON}>{busy ? c.sending : c.send}</button>
        </form>
    );
}
