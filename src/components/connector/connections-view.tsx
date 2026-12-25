'use client';

/** /me/connections: who reads this account, how often, and one tap to end it (docs/nghiep-vu/138 mục 4.2). */

import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { ConnectionList, Scope } from '@/src/lib/connector/rules';
import { useConnectorCopy } from './copy';
import { CARD, PRIMARY, SECONDARY } from './ui';

export function ConnectionsView() {
    const c = useConnectorCopy();
    const { t, locale } = useLanguage();
    const [list, setList] = useState<ConnectionList | 'guest' | 'failed' | null>(null);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState<string | null>(null);

    const load = useCallback(async () => {
        const res = await fetch('/api/player/connections', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
        setList(res?.ok ? ((await res.json()) as ConnectionList) : res?.status === 401 ? 'guest' : 'failed');
    }, []);
    useEffect(() => void load(), [load]);

    const change = async (method: 'PATCH' | 'DELETE', id: string, done: string) => {
        setBusy(true);
        const res = await fetch('/api/player/connections', { method, headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ id }) }).catch(() => null);
        // 404: already ended on another device.
        setNote(res?.ok || (method === 'DELETE' && res?.status === 404) ? done : c.failed);
        await load();
        setBusy(false);
    };
    const day = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', year: 'numeric' });
    const time = (iso: string) => new Date(iso).toLocaleString(locale, { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
    const label: Record<Scope, string> = { 'xp:read': c.xp, 'chip:read': c.chip };
    const ready = list && typeof list === 'object' ? list : null;
    const most = Math.max(1, ...(ready?.reads.map((r) => r.reads) ?? []));

    return (
        <div data-testid="connections">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.listTitle}</h1>
            <p className="mt-2 max-w-3xl text-color_text_sec">{c.listIntro}</p>
            <p role="status" className={note ? `${CARD} mt-4 text-sm text-color_text` : 'sr-only'}>{note}</p>

            {list === 'guest' && (
                <div className={`${CARD} mt-6`}>
                    <p className="text-color_text">{c.signInFirst}</p>
                    <Link href="/auth/sign-in?callbackUrl=%2Fme%2Fconnections" className={`${PRIMARY} mt-4`}>{t('nav.signIn')}</Link>
                </div>
            )}
            {list === 'failed' && <p className={`${CARD} mt-6 text-color_text`}>{c.failed}</p>}
            {ready && (
                <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
                    <div>
                        {ready.refusal === 'soon' && <p className={`${CARD} mb-4 text-color_text`}><strong>{c.soonTitle}.</strong> {c.soonText}</p>}
                        {ready.refusal === 'off' && <p className={`${CARD} mb-4 text-color_text`}><strong>{c.offTitle}.</strong> {c.offText}</p>}
                        {ready.refusal === 'minor' && <p className={`${CARD} mb-4 text-color_text`}>{c.minorText}</p>}
                        {ready.items.length === 0 && (
                            <div className={CARD}>
                                <p className="text-color_text">{c.empty}</p>
                                <Link href="/connect/claude" className={`${SECONDARY} mt-4`}>{c.guide}</Link>
                            </div>
                        )}
                        <ul className="space-y-4">
                            {ready.items.map((g) => (
                                <li key={g.id} className={CARD}>
                                    <h2 className="text-lg font-bold text-color_text">Claude</h2>
                                    <ul className="mt-2 list-disc ps-5 text-sm text-color_text">{g.scopes.map((s) => <li key={s}>{label[s]}</li>)}</ul>
                                    <p className="mt-3 text-sm text-color_text_sec">
                                        {c.connectedOn.replace('{date}', day(g.connectedAt))} · {c.expiresOn.replace('{date}', day(g.expiresAt))} · {g.lastReadAt ? c.lastRead.replace('{date}', time(g.lastReadAt)) : c.neverRead}
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-3">
                                        <button type="button" disabled={busy} onClick={() => change('DELETE', g.id, c.cutDone)} className={SECONDARY}>{c.cut}</button>
                                        {g.canRenew && <button type="button" disabled={busy} onClick={() => change('PATCH', g.id, c.renewed)} className={PRIMARY}>{c.renew}</button>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {ready.reads.length > 0 && (
                        <section aria-labelledby="connector-reads" className={CARD}>
                            <h2 id="connector-reads" className="font-bold text-color_text">{c.readsTitle}</h2>
                            <ul className="mt-3 space-y-2 text-sm">
                                {ready.reads.map((r) => (
                                    <li key={r.day} className="grid grid-cols-[4rem_1fr_2.5rem] items-center gap-2 text-color_text_sec">
                                        <span>{new Date(`${r.day}T00:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' })}</span>
                                        <span aria-hidden className="h-2 overflow-hidden rounded-full bg-color_main"><span className="block h-full rounded-full bg-color_accent" style={{ width: `${(r.reads / most) * 100}%` }} /></span>
                                        <span className="text-end font-semibold text-color_text">{r.reads}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-3 text-xs text-color_text_sec">{c.readsNote}</p>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
}

/** Settings: one row that leads to /me/connections. Absent until the connector is open to this account. */
export function ConnectionsRow() {
    const c = useConnectorCopy();
    const [shown, setShown] = useState(false);
    useEffect(() => {
        fetch('/api/player/connections', { credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                const list = res.ok ? ((await res.json()) as ConnectionList) : null;
                setShown(Boolean(list && (list.items.length || list.refusal === null || list.refusal === 'birth_year')));
            })
            .catch(() => undefined);
    }, []);
    if (!shown) return null;
    return (
        <section data-testid="connector-settings" className={`${CARD} mt-6 flex items-center justify-between gap-4 shadow-lg`}>
            <div>
                <h2 className="text-xl font-bold text-color_text">{c.listTitle}</h2>
                <p className="mt-1 text-sm text-color_text_sec">{c.settingsText}</p>
            </div>
            <Link href="/me/connections" className={`${SECONDARY} shrink-0`}>{c.settingsOpen}</Link>
        </section>
    );
}
