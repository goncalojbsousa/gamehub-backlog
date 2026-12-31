'use client';

import { useState } from 'react';
import { PLUS_COPY } from './copy';

/** Quan tâm: notes a wish, takes no money. The server decides whether this viewer may (docs/nghiep-vu/161 mục 12). */
export default function InterestButton({ id, initial, code }: { id: string; initial: boolean; code: 'vi' | 'en' }) {
    const c = PLUS_COPY[code];
    const [on, setOn] = useState(initial);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    async function toggle() {
        setBusy(true);
        setFailed(false);
        try {
            const res = await fetch('/api/plus/interest', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, on: !on }),
            });
            if (!res.ok) throw new Error(String(res.status));
            setOn(!on);
        } catch {
            setFailed(true);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mt-3">
            <button
                type="button"
                onClick={toggle}
                disabled={busy}
                aria-pressed={on}
                className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${on ? 'border border-border_detail bg-color_main text-color_text' : 'bg-color_accent text-white dark:text-background'} disabled:opacity-60`}
            >
                {on ? c.interested : c.interest}
            </button>
            {failed && <p role="alert" className="mt-2 text-sm text-color_text_sec">{c.interestFailed}</p>}
        </div>
    );
}
