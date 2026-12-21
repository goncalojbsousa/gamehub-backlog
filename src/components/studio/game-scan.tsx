'use client';

/**
 * The automatic check of a game's page (POST /api/studio/check), shown on the
 * tester, on the submission form and to the reviewer. Runs by itself when the
 * address is complete and has stopped changing.
 */
import { useEffect, useRef, useState } from 'react';
import { useScanCopy } from './copy';
import { SCAN_IDS, BLOCKING, type ScanId, type ScanReport } from '@/src/lib/studio/scan';
import { isHttpsUrl } from '@/src/lib/studio/fields';

/**
 * `embedded`: the page around it has seen the game run in a frame (it sent a
 * message). A game that talks from inside a frame is not blocked from one,
 * whatever its headers say (a same-origin game sends SAMEORIGIN, for example).
 */
export function GameScan({ url, title = '', embedded = false, onReport }: { url: string; title?: string; embedded?: boolean; onReport?: (r: ScanReport) => void }) {
    const c = useScanCopy();
    const [state, setState] = useState<'idle' | 'running' | 'failed' | ScanReport>('idle');
    const [run, setRun] = useState(0);
    const report = useRef(onReport);
    report.current = onReport;
    const name = useRef(title);
    name.current = title;

    useEffect(() => {
        setState('idle');
        let host = '';
        try {
            host = new URL(url).hostname;
        } catch {
            return;
        }
        if (!isHttpsUrl(url) || !/\.[a-z]{2,}$/i.test(host)) return;
        const abort = new AbortController();
        const timer = setTimeout(async () => {
            setState('running');
            try {
                const res = await fetch('/api/studio/check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, title: name.current.slice(0, 80) }), signal: abort.signal });
                if (!res.ok) throw new Error(String(res.status));
                const data = (await res.json()) as ScanReport;
                setState(data);
                report.current?.(data);
            } catch {
                if (!abort.signal.aborted) setState('failed');
            }
        }, 700);
        return () => {
            clearTimeout(timer);
            abort.abort();
        };
    }, [url, run]);

    if (state === 'idle') return null;
    const scanned = typeof state === 'object' ? state : null;
    const sameSite = (() => {
        try {
            return new URL(url).origin === window.location.origin;
        } catch {
            return false;
        }
    })();
    const done = scanned && scanned.checks.frame === 'fail' && (embedded || sameSite) ? { ...scanned, checks: { ...scanned.checks, frame: 'pass' as const } } : scanned;
    const site = typeof window === 'undefined' ? '' : window.location.origin;
    const wrong = done ? SCAN_IDS.filter((id) => done.checks[id] === 'fail' || (id === 'rounds' && done.rounds === 'portal')) : [];
    return (
        <section aria-live="polite" className="rounded-xl border border-border_detail bg-color_main p-3 text-sm text-color_text">
            <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{c.title}</p>
                {state !== 'running' ? (
                    <button type="button" onClick={() => setRun((n) => n + 1)} className="min-h-11 shrink-0 text-color_accent underline">{c.again}</button>
                ) : null}
            </div>
            {state === 'running' ? <p className="text-color_text_sec">{c.running}</p> : null}
            {state === 'failed' ? <p className="text-color_text_sec">{c.failed}</p> : null}
            {done?.ownDomain ? (
                <p className="mt-1">
                    <span className="mr-2 rounded-full bg-rose-700 px-2 py-0.5 text-[13px] font-medium text-white">{c.must}</span>
                    {c.ownDomain}
                </p>
            ) : null}
            {done && !done.ownDomain && wrong.length === 0 ? <p>{c.clean}</p> : null}
            {done ? (
                <details className="mt-2 text-[13px]" open={wrong.length > 0}>
                    <summary className="cursor-pointer text-color_text_sec">{c.seen.replace('{n}', String(SCAN_IDS.length)).replace('{ok}', String(SCAN_IDS.filter((id) => done.checks[id] === 'pass').length))}</summary>
                    <ul className="mt-1 space-y-0.5">
                        {SCAN_IDS.map((id) => (
                            <li key={id} className="flex gap-2">
                                <span aria-hidden="true">{done.checks[id] === 'pass' ? '✓' : done.checks[id] === 'fail' ? '✗' : '–'}</span>
                                <span className="min-w-0 flex-1">{c.names[id]}</span>
                                <span className="text-color_text_sec">{done.checks[id] === 'pass' ? c.ok : done.checks[id] === 'fail' ? (BLOCKING.includes(id) ? c.must : c.should) : c.skip}</span>
                            </li>
                        ))}
                    </ul>
                </details>
            ) : null}
            {done && wrong.length > 0 ? (
                <>
                    <ul className="mt-2 space-y-2">
                        {wrong.map((id) => (
                            <li key={id}>
                                <span className={`mr-2 rounded-full px-2 py-0.5 text-[13px] font-medium ${BLOCKING.includes(id) ? 'bg-rose-700 text-white' : 'bg-amber-200 text-amber-900 dark:bg-amber-800 dark:text-amber-50'}`}>
                                    {BLOCKING.includes(id) ? c.must : c.should}
                                </span>
                                {id === 'rounds' && done.rounds === 'portal' ? c.portal : c.fix[id].replace('{site}', site)}
                            </li>
                        ))}
                    </ul>
                </>
            ) : null}
        </section>
    );
}
