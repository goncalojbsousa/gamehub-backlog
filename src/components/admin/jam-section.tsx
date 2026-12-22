'use client';

/**
 * Doc 70 · Admin "Duyệt game" tab: game jams (docs 70, 73). Every entry with its QA state, the judges'
 * four marks (0–100), the numbers and scores; "Tính điểm" then "Công bố", by hand (no cron).
 * The database checks the admin again, and locks the scores once published.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { JAMS, JUDGE_CRITERIA, judgeAverage, minutesOf, type JamRules, type JudgeScores } from '@/src/lib/jams/rules';
import type { AdminJamEntry } from '@/src/lib/jams/server';

const field = 'min-h-11 w-20 rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-base text-color_text sm:min-h-0 sm:text-sm';
const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50 sm:min-h-9';

interface AdminJam {
    scoredAt: string | null;
    publishedAt: string | null;
    entries: AdminJamEntry[];
}

async function call<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data: T & { error?: string } }> {
    const res = await fetch(url, { ...init, cache: 'no-store', credentials: 'same-origin', headers: init?.body ? { 'Content-Type': 'application/json' } : undefined });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

const pct = (v: number | null) => (v === null ? '—' : String(Math.round(v * 100)));

export function JamSections() {
    return (
        <>
            {JAMS.map((jam) => (
                <JamSection key={jam.slug} jam={jam} />
            ))}
        </>
    );
}

function JamSection({ jam }: { jam: JamRules }) {
    const { t, locale } = useLanguage();
    const [data, setData] = useState<AdminJam | null>(null);
    const [missing, setMissing] = useState(false);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const r = await call<AdminJam>(`/api/admin/jams/${jam.slug}`);
        if (r.ok) setData(r.data);
        else setMissing(true);
    }, [jam.slug]);
    useEffect(() => {
        void load();
    }, [load]);

    async function act(key: string, url: string, init?: RequestInit) {
        setBusy(key);
        setError(null);
        const r = await call<object>(url, init);
        setBusy(null);
        if (!r.ok) setError(t('jam.ad.error', { code: r.data.error ?? '?' }));
        void load();
        return r.ok;
    }

    // Before the migration is applied (or without a database) the section stays out of the way.
    if (missing) return null;
    const active = data?.entries.filter((e) => e.status === 'ENTERED' || e.status === 'ACCEPTED').length ?? 0;
    const at = (iso: string) => new Date(iso).toLocaleString(locale);
    const published = Boolean(data?.publishedAt);
    const day = new Date(`${jam.resultsOn}T00:00:00Z`).toLocaleDateString(locale, { timeZone: 'UTC' });

    return (
        <section aria-labelledby={`ad-jam-${jam.slug}`} className="space-y-3 rounded-lg border border-red-300 p-3 dark:border-red-900">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`ad-jam-${jam.slug}`} className="text-lg font-semibold text-color_text">
                    <span aria-hidden="true">{jam.emoji} </span>
                    {t(jam.copy.name)} <span className="text-sm font-normal text-color_text_sec">· {t('jam.ad.count', { n: active, max: jam.maxEntries })}</span>
                </h2>
                <a href={`/jams/${jam.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm text-sky-700 underline dark:text-sky-300">
                    {t('jam.ad.page')}
                </a>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-color_text_sec">
                <button type="button" className={btn} disabled={busy !== null || published} onClick={() => void act('compute', `/api/admin/jams/${jam.slug}/compute`, { method: 'POST' })}>
                    {t('jam.ad.compute')}
                </button>
                <button
                    type="button"
                    className={btn}
                    disabled={busy !== null || published || !data?.scoredAt}
                    onClick={() => {
                        if (window.confirm(t('jam.ad.confirmPublish', { day }))) void act('publish', `/api/admin/jams/${jam.slug}/publish`, { method: 'POST' });
                    }}
                >
                    {t('jam.ad.publish')}
                </button>
                {data?.scoredAt && <span>{t('jam.ad.scoredAt', { at: at(data.scoredAt) })}</span>}
                {data?.publishedAt && <span className="font-semibold text-emerald-700 dark:text-emerald-300">{t('jam.ad.publishedAt', { at: at(data.publishedAt) })}</span>}
            </div>
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}
            {data && data.entries.length === 0 && <p className="text-sm text-color_text_sec">{t('jam.ad.none')}</p>}
            <ul className="space-y-3">
                {data?.entries.map((e) => (
                    <Entry key={e.id} entry={e} minPlayers={jam.minPlayers} locked={published} busy={busy === e.id} act={(init) => act(e.id, `/api/admin/jams/${jam.slug}/entries/${e.id}`, init)} />
                ))}
            </ul>
        </section>
    );
}

function Entry({ entry: e, minPlayers, locked, busy, act }: { entry: AdminJamEntry; minPlayers: number; locked: boolean; busy: boolean; act: (init: RequestInit) => Promise<boolean> }) {
    const { t } = useLanguage();
    const [marks, setMarks] = useState<Record<keyof JudgeScores, string>>(() => {
        const j = e.judges;
        return { looks: j ? String(j.looks) : '', firstMinute: j ? String(j.firstMinute) : '', theme: j ? String(j.theme) : '', kindness: j ? String(j.kindness) : '' };
    });
    const parsed = JUDGE_CRITERIA.map((k) => Number(marks[k]));
    const valid = JUDGE_CRITERIA.every((k, i) => marks[k] !== '' && Number.isInteger(parsed[i]) && parsed[i] >= 0 && parsed[i] <= 100);
    const scores = valid ? (Object.fromEntries(JUDGE_CRITERIA.map((k, i) => [k, parsed[i]])) as JudgeScores) : null;

    return (
        <li className="rounded-lg border border-border_detail bg-color_main p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-color_text">
                    {e.title} <span className="font-normal text-color_text_sec">· {e.studio}</span>
                </p>
                <p className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-color_sec px-2 py-0.5 text-color_text">{t(`jam.ad.kind.${e.kind}` as TranslationKey)}</span>
                    <span className={`rounded-full px-2 py-0.5 ${e.status === 'ACCEPTED' ? 'bg-emerald-600 text-white' : e.status === 'ENTERED' ? 'bg-amber-200 text-stone-900' : 'bg-zinc-300 text-zinc-800'}`}>
                        {t(`jam.ad.status.${e.status}` as TranslationKey)}
                    </span>
                    <span className="text-color_text_sec">{t(`studio.status.${e.submissionStatus}` as TranslationKey)}</span>
                </p>
            </div>
            {e.note && <p className="mt-1 whitespace-pre-line text-sm text-color_text">{e.note}</p>}
            {e.gameSlug && (
                <a href={`/play/${e.gameSlug}`} target="_blank" rel="noopener noreferrer" className="text-sm text-sky-700 underline dark:text-sky-300">
                    {t('stq.inArcade')}
                </a>
            )}
            {e.players !== null && (
                <p className="mt-1 text-sm text-color_text_sec">
                    {t('jam.ad.metrics', { players: e.players, minutes: minutesOf(e.avgPlayMs ?? 0), d1: pct(e.d1), d7: pct(e.d7), rate: pct(e.playRate) })}
                </p>
            )}
            {e.players !== null && (
                <p className="text-sm font-semibold text-color_text">
                    {e.ranked
                        ? e.finalScore !== null
                            ? t('jam.ad.final', { score: e.finalScore, metrics: e.metricsScore ?? '—' })
                            : `${t('jam.ad.final', { score: '—', metrics: e.metricsScore ?? '—' })} · ${t('jam.ad.unjudged')}`
                        : t('jam.ad.unranked', { min: minPlayers })}
                </p>
            )}
            {/* A new edition waits here for the jam QA; a new game follows the QA queue above. */}
            {e.kind === 'UPDATE' && e.status === 'ENTERED' && (
                <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className={btn} disabled={busy} onClick={() => void act({ method: 'PATCH', body: JSON.stringify({ status: 'ACCEPTED' }) })}>
                        {t('jam.ad.accept')}
                    </button>
                    <button type="button" className={btn} disabled={busy} onClick={() => void act({ method: 'PATCH', body: JSON.stringify({ status: 'RETURNED' }) })}>
                        {t('jam.ad.return')}
                    </button>
                </div>
            )}
            {e.kind === 'NEW' && e.status === 'ACCEPTED' && !locked && (
                <div className="mt-2">
                    <button type="button" className={btn} disabled={busy} onClick={() => void act({ method: 'PATCH', body: JSON.stringify({ status: 'RETURNED' }) })}>
                        {t('jam.ad.return')}
                    </button>
                </div>
            )}
            {e.status === 'ACCEPTED' && (
                <fieldset className="mt-3 rounded-lg border border-border_detail p-2" disabled={locked || busy}>
                    <legend className="px-1 text-xs font-semibold text-color_text">{t('jam.ad.judgesTitle')}</legend>
                    <div className="flex flex-wrap items-end gap-3">
                        {JUDGE_CRITERIA.map((k) => (
                            <label key={k} className="grid gap-1 text-xs text-color_text">
                                {t(`jam.ad.judge.${k}` as TranslationKey)}
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    max={100}
                                    step={1}
                                    className={field}
                                    value={marks[k]}
                                    onChange={(ev) => setMarks((m) => ({ ...m, [k]: ev.target.value }))}
                                />
                            </label>
                        ))}
                        <span className="pb-2 text-sm font-semibold tabular-nums text-color_text">{scores ? `${judgeAverage(scores).toFixed(1)} · ${t('jam.ad.judge.theme')} ${scores.theme}` : '—'}</span>
                        <button type="button" className={btn} disabled={!scores} onClick={() => scores && void act({ method: 'PATCH', body: JSON.stringify({ judges: scores }) })}>
                            {t('jam.ad.saveJudges')}
                        </button>
                    </div>
                </fieldset>
            )}
        </li>
    );
}
