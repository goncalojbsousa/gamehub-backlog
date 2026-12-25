'use client';

/**
 * G1 · Admin "Studio" tab: new builds of live games. Each build is checked on
 * the four commitments again (with the link scan), then goes to trial in the
 * Game9K frame; once the studio confirms it plays, it goes live in place of
 * the old one. A live build can be taken off: the one before comes back.
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { GATES, GATE_VERDICTS, QA_WORKING_DAYS, mergeQaGates, type QaGates } from '@/src/lib/studio/rules';
import { ACTIVE_RULES } from '@/src/lib/studio/game-rules';
import { adminBuildTransition, type AdminBuildAction, type BuildStatus } from '@/src/lib/studio/builds';
import { GameScan } from '@/src/components/studio/game-scan';
import { RuleChips } from '@/src/components/studio/rule-chips';
import { Pill } from '@/src/components/studio-ui';
import { ConfirmDialog } from '@/src/components/confirm-dialog';
import { BUILD_TONE } from '@/src/components/studio-builds/tone';
import { fill, useBuildsCopy } from '@/src/components/studio-builds/copy';
import { MadeBySummary } from '@/src/components/made-by/made-by-fields';
import type { MadeByParts } from '@/src/lib/made-by/rules';
import { useStudioCopy } from '@/src/app/[lang]/studio/copy';

const BuildFrame = dynamic(() => import('@/src/components/studio-builds/build-frame').then((m) => m.BuildFrame), { ssr: false });

interface BuildRow {
    id: string;
    number: number;
    version: string;
    changeNote: string | null;
    playUrl: string;
    imageUrl: string | null;
    orientation: string;
    usesSdk: boolean;
    madeBy: MadeByParts | null;
    status: BuildStatus;
    qaGates: QaGates;
    ruleCodes: string[];
    reviewerNote: string | null;
    studioOk: boolean;
    createdAt: string;
    liveAt: string | null;
    waitingDays: number;
    gameTitle: string;
    gameSlug: string | null;
    studioName: string;
    studioActive: boolean;
    live: { number: number; version: string; playUrl: string } | null;
}

const FILTERS = ['open', 'LIVE', 'CHANGES', 'REJECTED', 'ROLLED_BACK'] as const;
type Filter = (typeof FILTERS)[number];

const field = 'min-h-11 rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-base text-color_text sm:min-h-0 sm:text-sm';
const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50 sm:min-h-9';

/** The actions that make sense for a build in this status. */
function actionsFor(status: BuildStatus): AdminBuildAction[] {
    if (status === 'SUBMITTED') return ['take', 'test', 'changes', 'reject'];
    if (status === 'IN_QA') return ['test', 'changes', 'reject'];
    if (status === 'TESTING') return ['live', 'changes', 'reject'];
    if (status === 'LIVE') return ['rollback'];
    return [];
}

export function BuildsSection() {
    const { t, locale } = useLanguage();
    const c = useBuildsCopy();
    const sc = useStudioCopy();
    const [filter, setFilter] = useState<Filter>('open');
    const [rows, setRows] = useState<BuildRow[] | null>(null);
    const [counts, setCounts] = useState<Record<string, number>>({});
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [verdicts, setVerdicts] = useState<Record<string, QaGates>>({});
    const [picked, setPicked] = useState<Record<string, string[]>>({});
    const [playing, setPlaying] = useState<string | null>(null);
    const [asking, setAsking] = useState<{ row: BuildRow; action: AdminBuildAction } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);

    const load = useCallback(async () => {
        const res = await fetch(`/api/admin/studio/builds?status=${filter}`, { cache: 'no-store', credentials: 'same-origin' });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
            setRows(data.rows);
            setCounts(data.counts ?? {});
        } else setError(c.loadError);
    }, [filter, c.loadError]);

    useEffect(() => {
        void load();
    }, [load]);

    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
    const errText = (code: string | undefined) => (c.adminErr as Record<string, string>)[code ?? ''] ?? c.err.generic;

    function ask(row: BuildRow, action: AdminBuildAction) {
        const note = notes[row.id]?.trim() ?? '';
        const gates = mergeQaGates(row.qaGates, verdicts[row.id]);
        const rules = picked[row.id] ?? [];
        // The page knows the live build only when it is another one; the server checks the build before it.
        const check = adminBuildTransition(row.status, action, { note, gates, rules, studioOk: row.studioOk, hasPrevious: true });
        if (!check.ok) return setError(errText(check.error));
        setError(null);
        // Putting live, taking off and rejecting change what players or the studio get: ask once.
        if (action === 'live' || action === 'rollback' || action === 'reject') setAsking({ row, action });
        else void run(row, action);
    }

    async function run(row: BuildRow, action: AdminBuildAction) {
        const note = notes[row.id]?.trim() ?? '';
        const patch = verdicts[row.id];
        const rules = picked[row.id] ?? [];
        setBusy(row.id);
        const res = await fetch(`/api/admin/studio/builds/${row.id}`, {
            method: 'PATCH',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, ...(note ? { note } : {}), ...(patch ? { gates: patch } : {}), ...(rules.length ? { rules } : {}) }),
        });
        const data = await res.json().catch(() => ({}));
        setBusy(null);
        setAsking(null);
        if (!res.ok) {
            setError(errText(data.error));
            if (data.error === 'bad_state') void load(); // someone else moved it first: show where it is now
            return;
        }
        setNotes((n) => ({ ...n, [row.id]: '' }));
        setPicked((p) => ({ ...p, [row.id]: [] }));
        void load();
    }

    const openCount = (counts.SUBMITTED ?? 0) + (counts.IN_QA ?? 0) + (counts.TESTING ?? 0);
    const dialog = asking && {
        live: { title: c.confirmLiveTitle, text: c.confirmLiveText },
        rollback: { title: c.confirmRollbackTitle, text: c.confirmRollbackText },
        reject: { title: c.confirmRejectTitle, text: c.confirmRejectText },
    }[asking.action as 'live' | 'rollback' | 'reject'];

    return (
        <section aria-labelledby="stq-builds" className="space-y-3">
            <h2 id="stq-builds" className="text-lg font-semibold text-color_text">
                {c.adminTitle}
            </h2>
            <p className="text-sm text-color_text_sec">{c.adminLead}</p>
            <div className="flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                    <button
                        key={f}
                        type="button"
                        aria-pressed={filter === f}
                        onClick={() => setFilter(f)}
                        className={`min-h-11 rounded-full border px-3 py-1.5 text-sm font-medium sm:min-h-9 ${
                            filter === f ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'
                        }`}
                    >
                        {f === 'open' ? c.adminOpen : c.status[f]} ({f === 'open' ? openCount : (counts[f] ?? 0)})
                    </button>
                ))}
            </div>
            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}
            {rows && rows.length === 0 && <p className="text-sm text-color_text_sec">{c.adminEmpty}</p>}
            <ul className="space-y-3">
                {rows?.map((r) => {
                    const actions = actionsFor(r.status);
                    const review = r.status === 'SUBMITTED' || r.status === 'IN_QA';
                    const needsWords = actions.some((a) => a === 'changes' || a === 'reject' || a === 'rollback');
                    return (
                        <li key={r.id} className="rounded-lg border border-border_detail bg-color_main p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="min-w-0 break-words font-semibold text-color_text">
                                    {r.gameTitle} · #{r.number} {r.version} <span className="font-normal text-color_text_sec">· {r.studioName}</span>
                                </p>
                                <Pill tone={BUILD_TONE[r.status]}>{c.status[r.status]}</Pill>
                            </div>
                            <p className={`mt-1 text-sm ${r.waitingDays > QA_WORKING_DAYS ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-color_text_sec'}`}>
                                {fill(c.sentOn, { date: date(r.createdAt) })}
                                {review && ` · ${t('stq.waitingDays', { n: r.waitingDays })}`}
                                {r.liveAt && ` · ${fill(c.liveOn, { date: date(r.liveAt) })}`} · {t(`studio.orient.${r.orientation}` as TranslationKey)} · SDK {r.usesSdk ? '✓' : '—'}
                            </p>
                            <p className="mt-2 whitespace-pre-line break-words text-sm text-color_text">{r.changeNote ?? c.firstBuild}</p>
                            <div className="mt-2">
                                <MadeBySummary value={r.madeBy} />
                            </div>
                            <dl className="mt-2 grid gap-1 text-sm">
                                <div className="min-w-0">
                                    <dt className="inline font-semibold text-color_text">{c.adminNew}: </dt>
                                    <dd className="inline break-all">
                                        <a href={r.playUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-sky-700 underline dark:text-sky-300">
                                            {r.playUrl}
                                        </a>
                                    </dd>
                                </div>
                                {r.live && (
                                    <div className="min-w-0">
                                        <dt className="inline font-semibold text-color_text">
                                            {c.adminLive} (#{r.live.number} {r.live.version}):{' '}
                                        </dt>
                                        <dd className="inline break-all">
                                            <a href={r.live.playUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-sky-700 underline dark:text-sky-300">
                                                {r.live.playUrl}
                                            </a>
                                        </dd>
                                    </div>
                                )}
                            </dl>
                            {review && (
                                <div className="mt-2">
                                    <GameScan url={r.playUrl} title={r.gameTitle} />
                                </div>
                            )}
                            {r.status === 'TESTING' && (
                                <p className="mt-2 text-sm text-color_text">{r.studioOk ? c.adminStudioOk : c.adminWaitStudio}</p>
                            )}
                            {(r.status === 'TESTING' || review) && (
                                <div className="mt-2">
                                    <button type="button" className={btn} aria-expanded={playing === r.id} onClick={() => setPlaying((p) => (p === r.id ? null : r.id))}>
                                        {playing === r.id ? c.closePlay : c.play}
                                    </button>
                                    {playing === r.id && (
                                        <div className="mt-2">
                                            <BuildFrame url={r.playUrl} title={fill(c.frameTitle, { n: r.number })} orientation={r.orientation} />
                                        </div>
                                    )}
                                </div>
                            )}
                            {r.reviewerNote && (
                                <p className="mt-2 text-sm text-color_text_sec">
                                    {t('stq.lastNote')}: {r.reviewerNote}
                                </p>
                            )}
                            <RuleChips codes={r.ruleCodes} label={c.rulesCited} />
                            {actions.length > 0 && (
                                <div className="mt-3 space-y-2">
                                    {review && (
                                        <fieldset className="rounded-lg border border-border_detail p-2">
                                            <legend className="px-1 text-xs font-semibold text-color_text">{t('stq.gatesTitle')}</legend>
                                            <div className="grid gap-2 sm:grid-cols-2">
                                                {GATES.map((g) => {
                                                    const value = mergeQaGates(r.qaGates, verdicts[r.id])[g];
                                                    return (
                                                        <div key={g} role="radiogroup" aria-label={t(`studio.gate.${g}` as TranslationKey)} className="flex items-center justify-between gap-2 text-sm text-color_text">
                                                            <span>{t(`studio.gate.${g}` as TranslationKey)}</span>
                                                            <span className="flex gap-1">
                                                                {GATE_VERDICTS.map((v) => (
                                                                    <button
                                                                        key={v}
                                                                        type="button"
                                                                        role="radio"
                                                                        aria-checked={value === v}
                                                                        onClick={() => setVerdicts((all) => ({ ...all, [r.id]: { ...all[r.id], [g]: v } }))}
                                                                        className={`min-h-11 min-w-11 rounded-md border px-2 py-0.5 text-xs font-medium sm:min-h-8 ${
                                                                            value === v
                                                                                ? v === 'pass'
                                                                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                                                                    : 'border-rose-600 bg-rose-600 text-white'
                                                                                : 'border-border_detail text-color_text hover:bg-color_hover'
                                                                        }`}
                                                                    >
                                                                        {v === 'pass' ? '✓ ' : '✕ '}
                                                                        {t(`stq.verdict.${v}` as TranslationKey)}
                                                                    </button>
                                                                ))}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </fieldset>
                                    )}
                                    {actions.some((a) => a === 'changes' || a === 'reject') && (
                                        <fieldset className="rounded-lg border border-border_detail p-2">
                                            <legend className="px-1 text-xs font-semibold text-color_text">{sc.rulesPick}</legend>
                                            <div className="flex flex-wrap gap-1.5">
                                                {ACTIVE_RULES.map((rule) => {
                                                    const on = (picked[r.id] ?? []).includes(rule.code);
                                                    return (
                                                        <button
                                                            key={rule.code}
                                                            type="button"
                                                            aria-pressed={on}
                                                            title={(locale === 'vi' ? rule.vi : rule.en).text}
                                                            onClick={() =>
                                                                setPicked((all) => {
                                                                    const cur = all[r.id] ?? [];
                                                                    return { ...all, [r.id]: on ? cur.filter((x) => x !== rule.code) : [...cur, rule.code] };
                                                                })
                                                            }
                                                            className={`min-h-11 rounded-md border px-2 py-1 text-xs sm:min-h-8 ${on ? 'border-rose-600 bg-rose-600 text-white' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                                                        >
                                                            <span className="font-mono font-bold">{rule.code}</span> {(locale === 'vi' ? rule.vi : rule.en).title}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </fieldset>
                                    )}
                                    {needsWords && (
                                        <textarea
                                            className={`${field} w-full`}
                                            rows={2}
                                            maxLength={1000}
                                            aria-label={c.adminNote}
                                            placeholder={c.adminNote}
                                            value={notes[r.id] ?? ''}
                                            onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                                        />
                                    )}
                                    <div className="flex flex-wrap gap-2">
                                        {actions.map((a) => (
                                            <button key={a} type="button" className={btn} disabled={busy === r.id || (a === 'live' && !r.studioOk)} onClick={() => ask(r, a)}>
                                                {c.action[a]}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
            <ConfirmDialog
                open={asking !== null}
                title={dialog ? fill(dialog.title, { n: asking?.row.number ?? '' }) : ''}
                message={dialog?.text ?? ''}
                confirmLabel={c.confirm}
                destructive={asking?.action !== 'live'}
                isBusy={busy !== null}
                onConfirm={() => asking && void run(asking.row, asking.action)}
                onCancel={() => setAsking(null)}
            />
        </section>
    );
}
