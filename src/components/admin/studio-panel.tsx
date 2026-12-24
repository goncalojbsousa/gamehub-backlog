'use client';

/**
 * E1 · Admin "Studio" tab: make invite codes (shown once) and work the QA
 * queue of games studios send — take into QA, ask for changes, reject or
 * approve. Changes and rejections need a note the studio will read.
 */

import { GameScan } from '@/src/components/studio/game-scan';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { useStudioCopy } from '@/src/app/[lang]/studio/copy';
import { useSubmitCopy } from '@/src/app/[lang]/studio/submit/copy';
import type { Declaration } from '@/src/lib/studio/declaration';
import { ClaimsSection } from './claims-section';
import { LaunchpadSection } from './launchpad-section';
import { BuildsSection } from './builds-section';
import { DevlogSection } from './devlog-section';
import { GATES, GATE_VERDICTS, QA_WORKING_DAYS, SUBMISSION_STATUSES, mergeQaGates, reviewTransition, type QaGates, type ReviewAction, type SubmissionStatus, type Stage } from '@/src/lib/studio/rules';
import { ACTIVE_RULES } from '@/src/lib/studio/game-rules';
import { RuleChips } from '@/src/components/studio/rule-chips';
import { useRuleText } from '@/src/components/studio/use-rule-text';
import { SuspendedStudios } from './suspended-studios';
import { SubmissionThread } from '@/src/components/studio/submission-thread';
import { MadeBySummary } from '@/src/components/made-by/made-by-fields';
import type { MadeByParts } from '@/src/lib/made-by/rules';
import { JamSections } from './jam-section';

interface Invite {
    id: string;
    note: string;
    createdAt: string;
    expiresAt: string;
    usedAt: string | null;
    studioName: string | null;
}

interface Row {
    id: string;
    studioName: string;
    studioActive: boolean;
    studioEmail: string;
    declaration: (Partial<Declaration> & { signedAt: string }) | null;
    title: string;
    playUrl: string;
    imageUrl: string | null;
    gameSlug: string | null;
    qaGates: QaGates;
    category: string;
    description: string;
    ageRating: string;
    primarySkill: string | null;
    orientation: string;
    stage: Stage | null;
    usesSdk: boolean;
    madeBy: MadeByParts | null;
    status: SubmissionStatus;
    reviewerNote: string | null;
    ruleCodes: string[];
    messages: number;
    /** Doc 70 · the row's jam entry, if the game is in a jam. */
    jam: { slug: string; kind: string; status: string } | null;
    resubmitCount: number;
    rejectedCount: number;
    submittedAt: string;
    waitingDays: number;
}

// Phone first: 16px text (no iOS zoom on focus) and 44px targets, smaller from sm up.
const field = 'min-h-11 rounded-lg border border-border_detail bg-color_main px-2 py-1.5 text-base text-color_text sm:min-h-0 sm:text-sm';
const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50 sm:min-h-9';
const ACTIONS: ReviewAction[] = ['take', 'changes', 'reject', 'approve'];
const ERR: Record<string, TranslationKey> = {
    note_required: 'stq.noteRequired',
    gates_required: 'stq.gatesRequired',
    bad_state: 'stq.staleState',
    studio_suspended: 'studio.err.suspended',
};

async function call<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data: T & { error?: string } }> {
    const res = await fetch(url, {
        ...init,
        cache: 'no-store',
        credentials: 'same-origin',
        headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
    });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

export function StudioPanel() {
    const { t, locale } = useLanguage();
    const ruleText = useRuleText();
    const c = useStudioCopy();
    const s = useSubmitCopy();
    const [status, setStatus] = useState<SubmissionStatus>('SUBMITTED');
    const [jamOnly, setJamOnly] = useState(false);
    const [rows, setRows] = useState<Row[] | null>(null);
    const [counts, setCounts] = useState<Record<string, number>>({});
    const [invites, setInvites] = useState<Invite[]>([]);
    const [note, setNote] = useState('');
    const [fresh, setFresh] = useState<{ code: string; expiresAt: string } | null>(null);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [verdicts, setVerdicts] = useState<Record<string, QaGates>>({});
    const [picked, setPicked] = useState<Record<string, string[]>>({});
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);

    const loadQueue = useCallback(async () => {
        const r = await call<{ rows: Row[]; counts: Record<string, number> }>(`/api/admin/studio/submissions?status=${status}${jamOnly ? '&jam=1' : ''}`);
        if (r.ok) {
            setRows(r.data.rows);
            setCounts(r.data.counts);
        } else setError(t('cur.loadError'));
    }, [status, jamOnly, t]);

    const loadInvites = useCallback(async () => {
        const r = await call<{ invites: Invite[] }>('/api/admin/studio/invites');
        if (r.ok) setInvites(r.data.invites);
    }, []);

    useEffect(() => {
        void loadQueue();
    }, [loadQueue]);
    useEffect(() => {
        void loadInvites();
    }, [loadInvites]);

    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

    async function makeInvite(e: React.FormEvent) {
        e.preventDefault();
        setBusy('invite');
        const r = await call<{ code: string; expiresAt: string }>('/api/admin/studio/invites', { method: 'POST', body: JSON.stringify({ note }) });
        setBusy(null);
        if (!r.ok) return setError(t('cur.error'));
        setFresh({ code: r.data.code, expiresAt: r.data.expiresAt });
        setNote('');
        void loadInvites();
    }

    async function review(row: Row, action: ReviewAction) {
        const text = notes[row.id]?.trim() ?? '';
        const patch = verdicts[row.id];
        const rules = picked[row.id] ?? [];
        const check = reviewTransition(row.status, action, text, mergeQaGates(row.qaGates, patch), rules);
        if (!check.ok) return setError(check.error === 'rules_required' ? c.errRulesRequired : t(ERR[check.error] ?? 'cur.error'));
        // Approving puts a game in front of players and rejecting uses the studio's last try: ask once.
        if ((action === 'approve' || action === 'reject') && !window.confirm(t(action === 'approve' ? 'stq.confirmApprove' : 'stq.confirmReject'))) return;
        setBusy(row.id);
        setError(null);
        const r = await call<{ status: string }>(`/api/admin/studio/submissions/${row.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ action, ...(text ? { note: text } : {}), ...(patch ? { gates: patch } : {}), ...(rules.length ? { rules } : {}) }),
        });
        setBusy(null);
        if (r.data.error === 'bad_state') void loadQueue(); // someone else moved it first: show where it is now
        if (!r.ok) return setError(r.data.error === 'declaration_required' ? c.declNone : r.data.error === 'rules_required' ? c.errRulesRequired : t(ERR[r.data.error ?? ''] ?? 'cur.error'));
        setPicked((all) => ({ ...all, [row.id]: [] }));
        void loadQueue();
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <JamSections />
            <ClaimsSection />
            <SuspendedStudios />
            <LaunchpadSection />
            <BuildsSection />
            <DevlogSection />
            <section aria-labelledby="stq-invites" className="space-y-3">
                <h2 id="stq-invites" className="text-lg font-semibold text-color_text">
                    {t('stq.invitesTitle')}
                </h2>
                <form onSubmit={makeInvite} className="flex flex-wrap items-center gap-2">
                    <input className={`${field} min-w-60 flex-1`} placeholder={t('stq.notePlaceholder')} value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} />
                    <button type="submit" className={btn} disabled={busy === 'invite'}>
                        {t('stq.makeInvite')}
                    </button>
                </form>
                {fresh && (
                    <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-color_text">
                        {t('stq.codeOnce')} <code className="font-mono text-base font-bold tracking-widest">{fresh.code}</code> · {t('stq.expires')} {date(fresh.expiresAt)}
                    </p>
                )}
                {invites.length > 0 && (
                    <ul className="divide-y divide-border_detail rounded-lg border border-border_detail text-sm">
                        {invites.slice(0, 10).map((i) => (
                            <li key={i.id} className="flex flex-wrap justify-between gap-2 px-3 py-2 text-color_text">
                                <span>{i.note || '—'}</span>
                                <span className="text-color_text_sec">
                                    {i.usedAt
                                        ? `${t('stq.used')} ${date(i.usedAt)}${i.studioName ? ` · ${i.studioName}` : ''}`
                                        : new Date(i.expiresAt) < new Date()
                                          ? t('stq.expired')
                                          : `${t('stq.expires')} ${date(i.expiresAt)}`}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section aria-labelledby="stq-queue" className="space-y-3">
                <h2 id="stq-queue" className="text-lg font-semibold text-color_text">
                    {t('stq.queueTitle')}
                </h2>
                <div className="flex flex-wrap gap-2">
                    {SUBMISSION_STATUSES.map((s) => (
                        <button
                            key={s}
                            type="button"
                            aria-pressed={status === s}
                            onClick={() => setStatus(s)}
                            className={`min-h-11 rounded-full border px-3 py-1.5 text-sm font-medium sm:min-h-9 ${
                                status === s ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'
                            }`}
                        >
                            {t(`studio.status.${s}` as TranslationKey)} ({counts[s] ?? 0})
                        </button>
                    ))}
                    {/* Doc 70 · only games entered in a jam. */}
                    <button
                        type="button"
                        aria-pressed={jamOnly}
                        onClick={() => setJamOnly((v) => !v)}
                        className={`min-h-11 rounded-full border px-3 py-1.5 text-sm font-medium sm:min-h-9 ${
                            jamOnly ? 'border-red-700 bg-red-700 text-white' : 'border-red-300 text-color_text hover:bg-color_hover dark:border-red-900'
                        }`}
                    >
                        {t('jam.ad.onlyJam')}
                    </button>
                </div>
                {error && (
                    <p role="alert" className="text-sm text-red-600">
                        {error}
                    </p>
                )}
                {rows && rows.length === 0 && <p className="text-sm text-color_text_sec">{t('cur.empty')}</p>}
                <ul className="space-y-3">
                    {rows?.map((r) => {
                        const open = r.status === 'SUBMITTED' || r.status === 'IN_QA';
                        return (
                            <li key={r.id} className="rounded-lg border border-border_detail bg-color_main p-3">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <p className="font-semibold text-color_text">
                                        {r.title} <span className="font-normal text-color_text_sec">· {r.studioName}</span>
                                        {r.jam && (
                                            <span className="ms-2 inline-flex rounded-full bg-red-700 px-2 py-0.5 align-middle text-xs font-semibold text-white">
                                                Jam · {t(`jam.ad.kind.${r.jam.kind}` as TranslationKey)} · {t(`jam.ad.status.${r.jam.status}` as TranslationKey)}
                                            </span>
                                        )}
                                    </p>
                                    <p className={`text-sm ${r.waitingDays > QA_WORKING_DAYS ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-color_text_sec'}`}>
                                        {date(r.submittedAt)}
                                        {open && ` · ${t('stq.waitingDays', { n: r.waitingDays })}`}
                                    </p>
                                </div>
                                <p className="mt-1 text-sm text-color_text_sec">
                                    {t(`play.category.${r.category}` as TranslationKey)} · {r.ageRating === 'ALL' ? t('cur.ageAll') : r.ageRating} ·{' '}
                                    {r.primarySkill ? t(`skill.${r.primarySkill}` as TranslationKey) : t('cur.noSkill')} · {t(`studio.orient.${r.orientation}` as TranslationKey)}
                                    {r.stage && ` · ${s.stage[r.stage]}`} · SDK{' '}
                                    {r.usesSdk ? '✓' : '—'}
                                    {r.resubmitCount > 0 && ` · ${t('stq.resubmits', { n: r.resubmitCount })}`}
                                </p>
                                <div className="mt-2 flex gap-3">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    {r.imageUrl && <img src={r.imageUrl} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
                                    <p className="whitespace-pre-line text-sm text-color_text">{r.description}</p>
                                </div>
                                <a href={r.playUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-block break-all text-sm text-sky-700 underline dark:text-sky-300">
                                    {r.playUrl}
                                </a>
                                {r.gameSlug && (
                                    <a href={`/play/${r.gameSlug}`} target="_blank" rel="noopener noreferrer" className="ml-3 text-sm text-sky-700 underline dark:text-sky-300">
                                        {t('stq.inArcade')}
                                    </a>
                                )}
                                {open && (
                                    <div className="mt-2">
                                        <GameScan url={r.playUrl} title={r.title} />
                                    </div>
                                )}
                                <div className="mt-2">
                                    <MadeBySummary value={r.madeBy} />
                                </div>
                                <RightsSummary row={r} />
                                {r.reviewerNote && (
                                    <p className="mt-2 text-sm text-color_text_sec">
                                        {t('stq.lastNote')}: {r.reviewerNote}
                                    </p>
                                )}
                                <RuleChips codes={r.ruleCodes} label={c.rulesCited} />
                                <SubmissionThread endpoint={`/api/admin/studio/submissions/${r.id}/messages`} side="TEAM" count={r.messages} />
                                {open && (
                                    <div className="mt-3 space-y-2">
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
                                        <fieldset className="rounded-lg border border-border_detail p-2">
                                            <legend className="px-1 text-xs font-semibold text-color_text">{c.rulesPick}</legend>
                                            <div className="flex flex-wrap gap-1.5">
                                                {ACTIVE_RULES.map((rule) => {
                                                    const on = (picked[r.id] ?? []).includes(rule.code);
                                                    return (
                                                        <button
                                                            key={rule.code}
                                                            type="button"
                                                            aria-pressed={on}
                                                            title={ruleText(rule).text}
                                                            onClick={() =>
                                                                setPicked((all) => {
                                                                    const cur = all[r.id] ?? [];
                                                                    return { ...all, [r.id]: on ? cur.filter((x) => x !== rule.code) : [...cur, rule.code] };
                                                                })
                                                            }
                                                            className={`min-h-11 rounded-md border px-2 py-1 text-xs sm:min-h-8 ${on ? 'border-rose-600 bg-rose-600 text-white' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                                                        >
                                                            <span className="font-mono font-bold">{rule.code}</span> {ruleText(rule).title}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </fieldset>
                                        <textarea
                                            className={`${field} w-full`}
                                            rows={2}
                                            maxLength={1000}
                                            placeholder={t('stq.notePlaceholderReview')}
                                            value={notes[r.id] ?? ''}
                                            onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                                        />
                                        <div className="flex flex-wrap gap-2">
                                            {ACTIONS.filter((a) => !(a === 'take' && r.status !== 'SUBMITTED')).map((a) => (
                                                <button key={a} type="button" className={btn} disabled={busy === r.id} onClick={() => void review(r, a)}>
                                                    {t(`stq.action.${a}` as TranslationKey)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
}

/** What the studio signed: the reviewer checks it before passing the "legal" gate. */
function RightsSummary({ row }: { row: Row }) {
    const c = useStudioCopy();
    const { locale } = useLanguage();
    const d = row.declaration;
    if (!d) return <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">{c.declNone}</p>;
    const url = (href: string | undefined, label: string) =>
        href ? (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="mr-3 inline-flex min-h-11 items-center text-sky-700 underline dark:text-sky-300">
                {label}
            </a>
        ) : null;
    return (
        <div className="mt-2 rounded-lg border border-border_detail p-2 text-sm text-color_text">
            <p className="font-semibold">{c.declTitle}</p>
            <p>
                {d.basis && c[d.basis]}
                {d.licence && ` · ${d.licence}`} · {d.legalName} ({d.signerKind && c[d.signerKind]}, {d.country}) · {row.studioEmail}
            </p>
            <p className="whitespace-pre-line">
                {c.thirdParty}: {d.thirdParty}
            </p>
            <p className="whitespace-pre-line">
                {c.ai}: {d.ai && c[d.ai]}
                {d.aiNote && ` · ${d.aiNote}`}
            </p>
            {d.collectsData && <p>{c.collects}</p>}
            {url(d.proofUrl, c.declProof)}
            {url(d.privacyUrl, c.declPrivacy)}
            <p className="text-color_text_sec">
                {c.declSigned} {d.signerName} · {new Date(d.signedAt).toLocaleString(locale)} · {d.termsVersion}
            </p>
        </div>
    );
}
