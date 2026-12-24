'use client';

/** Settings → Passkeys: add one for this device, see them all, remove one (docs/nghiep-vu/115-dang-nhap-passkey.md). */

import { useCallback, useEffect, useState } from 'react';
import { signOut } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { localePath } from '@/src/lib/i18n/locale-path';
import type { PasskeyDevice, PasskeyList } from '@/src/lib/passkey/rules';
import { addPasskey, signInWithPasskey } from './client';
import { usePasskeyCopy } from './copy';

/** Product names: the same in every language. */
const DEVICE: Record<Exclude<PasskeyDevice, 'other'>, string> = { iphone: 'iPhone', ipad: 'iPad', android: 'Android', mac: 'Mac', windows: 'Windows' };

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-60';
const SECONDARY = `min-h-11 rounded-xl border border-border_detail bg-color_sec px-4 py-2 text-sm font-semibold text-color_text hover:bg-color_hover ${FOCUS}`;
const PRIMARY = `min-h-11 rounded-xl bg-color_accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 dark:text-background ${FOCUS}`;

export function PasskeySettings() {
    const c = usePasskeyCopy();
    const { locale } = useLanguage();
    const player = useOptionalPlayer();
    const [list, setList] = useState<PasskeyList | null>(null);
    const [busy, setBusy] = useState(false);
    const [asking, setAsking] = useState<string | null>(null);
    const [note, setNote] = useState<{ bad: boolean; text: string } | null>(null);

    const load = useCallback(async () => {
        const res = await fetch('/api/passkeys', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
        if (res?.ok) setList((await res.json()) as PasskeyList);
    }, []);
    // Again once the birth year is known: it decides whether one may be added.
    const birthYear = player?.progress?.age?.birthYear;
    useEffect(() => void load(), [load, birthYear]);

    if (!list?.available) return null;
    // An account under 18 has no passkeys: nothing to show (doc 115).
    if (list.refusal === 'passkey.minor' && !list.items.length) return null;

    const run = async (job: () => Promise<{ bad: boolean; text: string } | null>) => {
        setBusy(true);
        setNote(null);
        const result = await job().catch(() => ({ bad: true, text: c.failed }));
        await load();
        setNote(result);
        setBusy(false);
    };
    const add = () => run(async () => {
        const result = await addPasskey();
        return 'problem' in result ? { bad: true, text: c[result.problem] } : { bad: false, text: c.added };
    });
    const confirm = () => run(async () => {
        const problem = await signInWithPasskey();
        // The passkey may belong to another account: load the page again as whoever signed in.
        if (!problem) window.location.reload();
        return problem ? { bad: true, text: c[problem] } : null;
    });
    const remove = (id: string) => run(async () => {
        const res = await fetch(`/api/passkeys/${id}`, { method: 'DELETE', credentials: 'same-origin' });
        setAsking(null);
        // 404: already removed on another device.
        return res.ok || res.status === 404 ? { bad: false, text: c.removed } : { bad: true, text: c.failed };
    });
    const signInAgain = async () => {
        setBusy(true);
        // Leaving the account clears this device's copy: send what is waiting first.
        await Promise.race([player?.flush().catch(() => undefined), new Promise((r) => setTimeout(r, 3000))]);
        await signOut({ redirectTo: localePath('/auth/sign-in?callbackUrl=%2Fuser%2Fsettings', locale) });
    };
    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', year: 'numeric' });

    return (
        <section id="passkeys" aria-labelledby="passkeys-title" data-testid="passkey-settings" className="mt-6 scroll-mt-32 rounded-xl border border-border_detail bg-color_sec p-5 shadow-lg sm:p-8">
            <h2 id="passkeys-title" className="text-xl font-bold text-color_text">{c.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-color_text_sec">{c.intro}</p>

            {list.items.length ? (
                <ul className="mt-4 space-y-3">
                    {list.items.map((p) => (
                        <li key={p.id} className="rounded-lg border border-border_detail bg-color_main p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-semibold text-color_text">{p.device === 'other' ? c.otherDevice : DEVICE[p.device]}</p>
                                    <p className="mt-1 text-xs text-color_text_sec">
                                        {c.addedOn.replace('{date}', date(p.createdAt))}
                                        {p.lastUsedAt ? ` · ${c.usedOn.replace('{date}', date(p.lastUsedAt))}` : ''}
                                    </p>
                                    {p.synced && <p className="mt-1 text-xs text-color_text_sec">{c.synced}</p>}
                                </div>
                                {asking !== p.id && (
                                    <button type="button" disabled={busy} onClick={() => setAsking(p.id)} className={`${SECONDARY} shrink-0`}>{c.remove}</button>
                                )}
                            </div>
                            {asking === p.id && (
                                <div className="mt-3 border-t border-border_detail pt-3">
                                    <p className="text-sm text-color_text">{c.removeAsk}</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <button type="button" disabled={busy} onClick={() => remove(p.id)} className={SECONDARY}>{c.removeYes}</button>
                                        <button type="button" disabled={busy} onClick={() => setAsking(null)} className={SECONDARY}>{c.cancel}</button>
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 text-sm text-color_text">{c.empty}</p>
            )}

            <div className="mt-4">
                {list.refusal === null && (
                    <button type="button" disabled={busy} onClick={add} className={`${PRIMARY} w-full sm:w-auto`}>{busy ? c.adding : c.add}</button>
                )}
                {list.refusal === 'passkey.recent_sign_in' && (
                    <>
                        <p className="text-sm text-color_text">{c.recentText}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {list.items.length > 0 && <button type="button" disabled={busy} onClick={confirm} className={PRIMARY}>{c.recentPasskey}</button>}
                            <button type="button" disabled={busy} onClick={signInAgain} className={SECONDARY}>{c.recentAgain}</button>
                        </div>
                    </>
                )}
                {list.refusal === 'passkey.needs_birth_year' && <p className="text-sm text-color_text">{c.needsBirthYear}</p>}
                {list.refusal === 'passkey.too_many' && <p className="text-sm text-color_text">{c.tooMany}</p>}
            </div>

            <p role={note?.bad ? 'alert' : 'status'} className={note ? 'mt-3 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text' : 'sr-only'}>{note?.text}</p>
            <p className="mt-4 text-xs leading-relaxed text-color_text_sec">{c.lost}</p>
        </section>
    );
}
