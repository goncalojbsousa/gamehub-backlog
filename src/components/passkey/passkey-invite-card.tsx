'use client';

import { useEffect, useState } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';
import type { PasskeyList } from '@/src/lib/passkey/rules';
import { addPasskey, passkeysSupported } from './client';
import { usePasskeyCopy } from './copy';

const DISMISSED_KEY = 'g9k.passkey-invite';

function dismissed(): boolean {
    try {
        return localStorage.getItem(DISMISSED_KEY) !== null;
    } catch {
        return true; // Cannot remember a "no": do not ask.
    }
}

/** Never over a game (P2), nor where the page is about signing in or already shows the same choice. */
const quiet = (path: string | null) => !path || /^\/(play\/|auth|admin|privacy|terms|user\/settings)/.test(path);

export default function PasskeyInviteCard({ onDone }: { onDone: () => void }) {
    const c = usePasskeyCopy();
    const pathname = usePathname();
    const [wanted, setWanted] = useState(false);
    const [free, setFree] = useState(false);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState<string | null>(null);

    useEffect(() => {
        if (!passkeysSupported() || dismissed()) return onDone();
        let alive = true;
        fetch('/api/passkeys', { credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? (r.json() as Promise<PasskeyList>) : null))
            .catch(() => null)
            .then((list) => {
                if (!alive) return;
                if (list?.available && list.refusal === null && !list.items.length) setWanted(true);
                else onDone();
            });
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once per sign-in
    }, []);

    // One card in the corner at a time: give way to the daily reminder, the consent question and the language hint.
    useEffect(() => {
        if (!wanted || busy) return;
        const timer = window.setInterval(() => {
            setFree(!document.querySelector('[data-corner-busy]:not([data-testid="passkey-invite"])'));
        }, 1000);
        return () => window.clearInterval(timer);
    }, [wanted, busy]);

    if (!wanted || !free || quiet(pathname)) return null;

    const close = () => {
        try {
            localStorage.setItem(DISMISSED_KEY, '1');
        } catch {
            // Private mode: it may ask again on the next sign-in.
        }
        onDone();
    };
    const add = async () => {
        setBusy(true);
        const result = await addPasskey();
        setBusy(false);
        setNote('problem' in result ? c[result.problem] : c.added);
        if (!('problem' in result)) window.setTimeout(close, 5000);
    };

    const button =
        'min-h-11 flex-1 rounded-xl border border-border_detail bg-color_main px-2 py-2 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-60';
    return (
        <section
            aria-labelledby="passkey-invite-title"
            data-testid="passkey-invite"
            data-corner-busy=""
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] start-3 z-40 w-[min(24rem,calc(100%-5.5rem))] rounded-2xl border border-border_detail bg-color_sec p-4 text-color_text shadow-xl phone-land:p-3"
        >
            <h2 id="passkey-invite-title" className="text-sm font-semibold">{c.inviteTitle}</h2>
            <p role="status" className="mt-1 text-xs leading-relaxed text-color_text_sec">{note ?? c.inviteText}</p>
            <div className="mt-3 flex gap-2">
                <button type="button" disabled={busy} className={button} onClick={add}>{c.inviteYes}</button>
                <button type="button" disabled={busy} className={button} onClick={close}>{c.inviteNo}</button>
            </div>
        </section>
    );
}
