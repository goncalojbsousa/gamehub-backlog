'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useLinkHealthCopy } from './link-health-copy';

type Demoted = {
    slug: string;
    title: string;
    url: string;
    reason: string | null;
    demotedAt: string;
    lastCheckedAt: string | null;
    lastStatus: number | null;
    lastError: string | null;
    lastOkAt: string | null;
    failures: number;
};

type Run = { ranAt: string; catalogue: number; checked: number; ok: number; unclear: number; dead: number; demoted: number; restored: number; held: number; note: string | null };

type Report = { migrated: boolean; demoted: Demoted[]; suspects: number; runs: Run[]; tracked: number };

const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));

/** Admin › Link game (doc 33): games the nightly check took off the shelves, the last runs, and a manual put-back. */
export function LinkHealthPanel() {
    const { t, locale } = useLanguage();
    const c = useLinkHealthCopy();
    const [report, setReport] = useState<Report | null>(null);
    const [failed, setFailed] = useState(false);
    const [busy, setBusy] = useState<string | null>(null);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const res = await fetch('/api/admin/link-health', { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            setReport((await res.json()) as Report);
        } catch {
            setFailed(true);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    async function restore(slug: string) {
        setBusy(slug);
        const res = await fetch('/api/admin/link-health', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug }) }).catch(() => null);
        setBusy(null);
        if (res?.ok) void load();
        else setFailed(true);
    }

    const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString(locale) : c.never);

    return (
        <div className="p-4 sm:p-6">
            <p className="max-w-3xl text-sm text-color_text_sec">{c.lead}</p>
            {failed ? <p className="mt-4 text-red-600 dark:text-red-400">{t('err.generic')}</p> : null}
            {report && !report.migrated ? <p className="mt-4 rounded-lg border border-border_detail bg-background p-4 text-sm text-color_text">{c.notMigrated}</p> : null}

            {report?.migrated ? (
                <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <section>
                        <h2 className="text-lg font-semibold text-color_text">{fill(c.demoted, { n: report.demoted.length })}</h2>
                        <p className="mt-1 text-sm text-color_text_sec">
                            {fill(c.tracked, { n: report.tracked })}
                            {report.suspects ? ` · ${fill(c.suspects, { n: report.suspects })}` : ''}
                        </p>
                        {report.demoted.length === 0 ? <p className="mt-4 text-color_text_sec">{c.empty}</p> : <p className="mt-2 text-xs text-color_text_sec">{c.restoreHint}</p>}
                        <ul className="mt-3 space-y-3">
                            {report.demoted.map((d) => (
                                <li key={d.slug} className="rounded-lg border border-border_detail bg-background p-4">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <Link href={`/play/${d.slug}`} target="_blank" className="font-semibold text-color_text hover:underline">
                                            {d.title}
                                        </Link>
                                        <span className="text-xs text-color_text_sec">{d.slug}</span>
                                    </div>
                                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                                        <div>
                                            <dt className="text-xs text-color_text_sec">{c.reason}</dt>
                                            <dd className="text-color_text">{d.reason ?? '–'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-color_text_sec">{c.hiddenSince}</dt>
                                            <dd className="text-color_text">{when(d.demotedAt)}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-color_text_sec">{c.lastCheck}</dt>
                                            <dd className="text-color_text">
                                                {when(d.lastCheckedAt)}
                                                {d.lastStatus || d.lastError ? ` · ${d.lastStatus ? `HTTP ${d.lastStatus}` : d.lastError}` : ''}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-color_text_sec">{c.lastOk}</dt>
                                            <dd className="text-color_text">{when(d.lastOkAt)}</dd>
                                        </div>
                                    </dl>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            disabled={busy === d.slug}
                                            onClick={() => restore(d.slug)}
                                            className="min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 disabled:opacity-60 dark:text-background"
                                        >
                                            {c.restore}
                                        </button>
                                        <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm text-color_text hover:bg-color_hover">
                                            {c.open}
                                        </a>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-lg font-semibold text-color_text">{c.runs}</h2>
                        {report.runs.length === 0 ? <p className="mt-4 text-color_text_sec">{c.noRuns}</p> : null}
                        <ul className="mt-3 space-y-2">
                            {report.runs.map((r) => (
                                <li key={r.ranAt} className="rounded-lg border border-border_detail bg-background p-3 text-sm">
                                    <time dateTime={r.ranAt} className="text-xs text-color_text_sec">
                                        {new Date(r.ranAt).toLocaleString(locale)}
                                    </time>
                                    <p className="text-color_text">{fill(c.runLine, { checked: r.checked, ok: r.ok, unclear: r.unclear, dead: r.dead, demoted: r.demoted, restored: r.restored })}</p>
                                    {r.note === 'over_cap' ? <p className="mt-1 font-medium text-amber-700 dark:text-amber-300">{fill(c.overCap, { n: r.held })}</p> : null}
                                    {r.note === 'suspect_batch' ? <p className="mt-1 font-medium text-amber-700 dark:text-amber-300">{c.suspectBatch}</p> : null}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            ) : null}
        </div>
    );
}
