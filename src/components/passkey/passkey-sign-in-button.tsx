'use client';

import { useState } from 'react';
import { usePasskeyCopy } from './copy';
import { signInWithPasskey } from './client';

const KeyIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="15" r="4.5" />
        <path d="M11.5 11.5 20 3m-4 4 3 3" />
    </svg>
);

/**
 * "Đăng nhập bằng passkey" on the sign-in page. Always drawn, even where the browser has no
 * passkeys (inside Zalo or Facebook, perhaps): pressing it then says to open Safari or Chrome.
 */
export function PasskeySignInButton({ callbackUrl, onStart }: { callbackUrl: string; onStart: () => Promise<void> }) {
    const c = usePasskeyCopy();
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState<string | null>(null);

    const go = async () => {
        setBusy(true);
        setProblem(null);
        await onStart();
        const failed = await signInWithPasskey();
        if (!failed) {
            window.location.assign(callbackUrl);
            return;
        }
        setProblem(c[failed]);
        setBusy(false);
    };

    return (
        <div data-testid="passkey-sign-in">
            <button
                type="button"
                onClick={go}
                disabled={busy}
                className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl border border-border_detail bg-color_sec px-6 py-4 font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-60"
            >
                <KeyIcon />
                <span className="text-base">{busy ? c.adding : c.signIn}</span>
            </button>
            <p className="mt-2 text-xs text-color_text_sec">{c.signInHint}</p>
            {problem && (
                <p role="alert" className="mt-3 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                    {problem}
                </p>
            )}
        </div>
    );
}
