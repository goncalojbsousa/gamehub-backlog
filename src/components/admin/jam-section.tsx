'use client';

/**
 * Doc 70 · Admin "Duyệt game" tab: game jams (docs 70, 73). Every entry with its QA state, the admin's
 * own two marks (0–100), the numbers and scores; "Tính điểm" then "Công bố", by hand (no cron).
 * The database checks the admin again, and locks the scores once published.
 */

import { useCallback, useEffect, useId, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { JAMS, JUDGE_CRITERIA, JUDGING_MODES, PAIR_ROUNDS, minutesOf, type JamRules, type JudgeScores, type JudgingMode } from '@/src/lib/jams/rules';
import type { AdminJamEntry } from '@/src/lib/jams/server';
import { JamPanel, JamVotes } from './jam-panel';
import { call } from './admin-call';

const field = 'min-h-11 w-20 rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-base text-color_text sm:min-h-0 sm:text-sm';
const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50 sm:min-h-9';

interface AdminJam {
    scoredAt: string | null;
    publishedAt: string | null;
    judgingMode: JudgingMode;
    pairRounds: number;
    entries: AdminJamEntry[];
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
            {data && <JudgingChoice key={`${data.judgingMode}${data.pairRounds}`} mode={data.judgingMode} rounds={data.pairRounds} disabled={published || busy !== null} save={(judging) => act('judging', `/api/admin/jams/${jam.slug}`, { method: 'PATCH', body: JSON.stringify(judging) })} />}
            {data && data.entries.length === 0 && <p className="text-sm text-color_text_sec">{t('jam.ad.none')}</p>}
            {data && (
                <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
                    <JamPanel slug={jam.slug} />
                    <JamVotes slug={jam.slug} entries={data.entries} locked={published} />
                </div>
            )}
            <ul className="space-y-3">
                {data?.entries.map((e) => (
                    <Entry key={e.id} entry={e} minPlayers={jam.minPlayers} marksOn={data.judgingMode !== 'PAIRS'} locked={published} busy={busy === e.id} act={(init) => act(e.id, `/api/admin/jams/${jam.slug}/entries/${e.id}`, init)} />
                ))}
            </ul>
        </section>
    );
}

/** Doc 79 · How this jam is judged: game by game, blind pairs, or both. */
function JudgingChoice({ mode, rounds, disabled, save }: { mode: JudgingMode; rounds: number; disabled: boolean; save: (judging: { judgingMode: JudgingMode; pairRounds: number }) => Promise<boolean> }) {
    const { t } = useLanguage();
    // Two jams share the page: each needs its own radio group.
    const group = useId();
    const [judgingMode, setMode] = useState(mode);
    const [text, setText] = useState(String(rounds));
    const pairRounds = Number(text);
    const valid = Number.isInteger(pairRounds) && pairRounds >= PAIR_ROUNDS.min && pairRounds <= PAIR_ROUNDS.max;
    return (
        <fieldset disabled={disabled} className="rounded-lg border border-border_detail bg-color_main p-3">
            <legend className="px-1 text-sm font-semibold text-color_text">{t('jam.ad.mode.title')}</legend>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-color_text">
                {JUDGING_MODES.map((m) => (
                    <label key={m} className="flex min-h-11 items-center gap-2">
                        <input type="radio" name={group} value={m} checked={judgingMode === m} onChange={() => setMode(m)} className="h-5 w-5" />
                        {t(`jam.ad.mode.${m}` as TranslationKey)}
                    </label>
                ))}
                {judgingMode !== 'SINGLE' && (
                    <label className="flex min-h-11 items-center gap-2">
                        {t('jam.ad.mode.rounds')}
                        <input type="number" inputMode="numeric" min={PAIR_ROUNDS.min} max={PAIR_ROUNDS.max} step={1} className={field} value={text} onChange={(e) => setText(e.target.value)} />
                    </label>
                )}
                <button type="button" className={btn} disabled={!valid || (judgingMode === mode && pairRounds === rounds)} onClick={() => void save({ judgingMode, pairRounds })}>
                    {t('jam.ad.mode.save')}
                </button>
            </div>
            {judgingMode !== 'SINGLE' && <p className="mt-1 text-xs text-color_text_sec">{t('jam.ad.mode.hint')}</p>}
        </fieldset>
    );
}

function Entry({ entry: e, minPlayers, marksOn, locked, busy, act }: { entry: AdminJamEntry; minPlayers: number; marksOn: boolean; locked: boolean; busy: boolean; act: (init: RequestInit) => Promise<boolean> }) {
    const { t } = useLanguage();
    const [marks, setMarks] = useState<Record<keyof JudgeScores, string>>(() => {
        return { judgeScore: e.mine ? String(e.mine.judgeScore) : '', themeScore: e.mine ? String(e.mine.themeScore) : '' };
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
                    <legend className="px-1 text-xs font-semibold text-color_text">{t(marksOn ? 'jam.ad.judge.title' : 'jam.ad.mode.PAIRS')}</legend>
                    <div className="flex flex-wrap items-end gap-3">
                        {marksOn && JUDGE_CRITERIA.map((k) => (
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
                        <span className="pb-2 text-sm font-semibold tabular-nums text-color_text">{t('jam.ad.judge.average', { n: e.judgeCount, judge: e.judgeScore ?? '—', theme: e.themeScore ?? '—' })}</span>
                        {marksOn && (
                            <button type="button" className={btn} disabled={!scores} onClick={() => scores && void act({ method: 'PATCH', body: JSON.stringify({ scores }) })}>
                                {t('jam.ad.saveJudges')}
                            </button>
                        )}
                    </div>
                </fieldset>
            )}
        </li>
    );
}
