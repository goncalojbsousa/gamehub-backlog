'use client';

/** /oauth/authorize: what Claude asks to read, nothing ticked in advance (docs/nghiep-vu/138 mục 4). */

import { useEffect, useState } from 'react';
import { signOut } from 'next-auth/react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { localePath } from '@/src/lib/i18n/locale-path';
import type { LinkRefusal, Scope } from '@/src/lib/connector/rules';
import { useConnectorCopy } from './copy';
import { CARD, PRIMARY, SECONDARY } from './ui';

/** A plain link: a <Link> would fetch it in advance and cancel the request before anyone decides. */
const CANCEL = '/api/oauth/cancel';

export type ConsentState =
    | { kind: 'again' }
    | { kind: 'refused'; refusal: LinkRefusal }
    | { kind: 'ask'; username: string | null; scopes: Scope[]; ticket: string };

export function ConsentView({ state }: { state: ConsentState }) {
    const c = useConnectorCopy();
    const { locale } = useLanguage();
    const player = useOptionalPlayer();
    const [picked, setPicked] = useState<Scope[]>([]);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    // The birth-year sheet of the app opens by itself; once answered, ask the server again.
    const birthYear = player?.progress?.age?.birthYear;
    const waiting = state.kind === 'refused' && state.refusal === 'birth_year';
    useEffect(() => {
        if (waiting && birthYear) window.location.reload();
    }, [waiting, birthYear]);

    if (state.kind !== 'ask') {
        const [title, text] = {
            again: [c.againTitle, c.againText],
            soon: [c.soonTitle, c.soonText],
            off: [c.offTitle, c.offText],
            minor: [c.minorTitle, c.minorText],
            birth_year: [c.birthTitle, c.birthText],
            banned: [c.bannedTitle, c.bannedText],
        }[state.kind === 'again' ? 'again' : state.refusal];
        return (
            <section className={CARD} data-testid="connector-refused">
                <h1 className="text-2xl font-bold text-color_text">{title}</h1>
                <p className="mt-3 text-color_text_sec">{text}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                    {state.kind === 'again' ? <Link href="/connect/claude" className={PRIMARY}>{c.guide}</Link> : <a href={CANCEL} className={PRIMARY}>{c.back}</a>}
                </div>
            </section>
        );
    }

    const agree = async () => {
        setBusy(true);
        setFailed(false);
        const res = await fetch('/api/player/connections', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ ticket: state.ticket, scopes: picked }),
        }).catch(() => null);
        const body = (await res?.json().catch(() => null)) as { redirectTo?: string } | null;
        if (res?.ok && body?.redirectTo) return window.location.assign(body.redirectTo);
        setFailed(true);
        setBusy(false);
    };
    const switchAccount = async () => {
        setBusy(true);
        // Leaving the account clears this device's copy: send what is waiting first.
        await Promise.race([player?.flush().catch(() => undefined), new Promise((r) => setTimeout(r, 3000))]);
        await signOut({ redirectTo: localePath('/auth/sign-in?callbackUrl=%2Foauth%2Fauthorize', locale) });
    };
    const label: Record<Scope, { text: string; hint?: string }> = { 'xp:read': { text: c.xp, hint: c.xpHint }, 'chip:read': { text: c.chip } };

    return (
        <section className={CARD} data-testid="connector-consent">
            <h1 className="text-2xl font-bold text-color_text">{c.consentTitle}</h1>
            <p className="mt-3 text-color_text">{c.consentIntro}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 text-sm text-color_text_sec">
                {state.username && <span className="break-all">{c.account.replace('{name}', state.username)}</span>}
                <button type="button" disabled={busy} onClick={switchAccount} className="min-h-11 font-semibold text-color_text underline underline-offset-4">{c.switchAccount}</button>
            </div>

            <fieldset className="mt-3">
                <legend className="font-semibold text-color_text">{c.pick}</legend>
                {state.scopes.map((s) => (
                    <label key={s} className="mt-2 flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-border_detail bg-color_main p-3 text-color_text">
                        <input
                            type="checkbox"
                            checked={picked.includes(s)}
                            onChange={(e) => setPicked(e.target.checked ? [...picked, s] : picked.filter((x) => x !== s))}
                            className="mt-0.5 h-5 w-5 shrink-0 accent-color_accent"
                        />
                        <span>
                            {label[s].text}
                            {label[s].hint && <span className="mt-1 block text-sm text-color_text_sec">{label[s].hint}</span>}
                        </span>
                    </label>
                ))}
            </fieldset>

            <ul className="mt-4 list-disc space-y-2 ps-5 text-sm leading-relaxed text-color_text_sec">
                {[c.notSent, c.readOnly, c.abroad, c.term].map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="mt-4 text-sm font-semibold text-color_text">{c.onlyYou}</p>
            <p className="mt-1 text-sm text-color_text_sec">{c.returns}</p>

            <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" disabled={busy || !picked.length} onClick={agree} className={`${PRIMARY} flex-1 sm:flex-none`}>{busy ? c.working : c.agree}</button>
                <a href={CANCEL} className={`${SECONDARY} flex-1 sm:flex-none`}>{c.decline}</a>
            </div>
            <p role="alert" className={failed ? 'mt-3 text-sm text-color_text' : 'sr-only'}>{failed ? c.failed : ''}</p>
        </section>
    );
}
