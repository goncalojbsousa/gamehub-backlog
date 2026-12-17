'use client';

/**
 * E1 · `/studio`: how the portal works, open a studio, then follow each
 * game the studio sent (status, review note, working days waited).
 * Signed-in adults only; up to 3 studios each. The owner edits the studio
 * and invites members; `?join=CODE` opens the join form first.
 */

import { Manifesto } from '@/src/components/manifesto';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { MAX_STUDIOS_PER_USER, QA_WORKING_DAYS } from '@/src/lib/studio/rules';
import type { StudioView as Studio } from '@/src/lib/studio/server';
import { StatusPill, StudioGate, api, card, input, primary, secondary, useStudioError } from './studio-shared';
import { StudioClaims } from './studio-claims';
import { StudioExpert } from './studio-expert';
import { StudioGuide } from './studio-guide';
import { StudioEdit, StudioJoin, StudioMembers } from './studio-members';
import { useStudioCopy } from './copy';
import { RuleChips } from '@/src/components/studio/rule-chips';
import { SubmissionThread } from '@/src/components/studio/submission-thread';

export function StudioView() {
    const { t } = useLanguage();
    const c = useStudioCopy();
    const { status } = useSession();
    const errorText = useStudioError();
    const [studios, setStudios] = useState<Studio[] | null>(null);
    const [blocked, setBlocked] = useState<'age' | null>(null);
    const [failed, setFailed] = useState(false);
    const [form, setForm] = useState({ code: '', name: '', contactEmail: '' });
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [joinLink, setJoinLink] = useState(false);
    const [here, setHere] = useState('/studio');

    const load = useCallback(async () => {
        const r = await api<{ studios: Studio[]; error?: string }>('/api/studio');
        if (r.ok) setStudios(r.data.studios);
        else if (r.status === 403 && r.data.error === 'age') setBlocked('age');
        else setFailed(true);
    }, []);

    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    useEffect(() => {
        setJoinLink(new URLSearchParams(window.location.search).has('join'));
        setHere(window.location.pathname + window.location.search);
    }, []);

    if (status === 'loading') return null;

    const header = (
        <>
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('studio.title')}</h1>
            <p className="mt-2 text-color_text_sec">{t('studio.lead')}</p>
            <div className="mt-4">
                <Manifesto variant="studio" />
            </div>
        </>
    );
    if (status !== 'authenticated' || blocked) {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-6">
                {header}
                <StudioGate kind={blocked ?? 'signin'} next={here} />
                <StudioGuide />
            </div>
        );
    }

    async function open(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setMessage(null);
        const r = await api<{ ok?: boolean; error?: string }>('/api/studio', { method: 'POST', body: JSON.stringify(form) });
        setBusy(false);
        if (r.ok) {
            setForm({ code: '', name: '', contactEmail: '' });
            setMessage(t('studio.opened'));
            void load();
        } else setMessage(errorText(r.data.error));
    }

    async function withdraw(id: string) {
        if (!window.confirm(c.withdrawConfirm)) return;
        setBusy(true);
        const r = await api<{ error?: string }>(`/api/studio/submissions/${id}/withdraw`, { method: 'POST' });
        setBusy(false);
        if (r.ok) void load();
        else setMessage(errorText(r.data.error));
    }

    const canOpen = (studios?.length ?? 0) < MAX_STUDIOS_PER_USER;

    return (
        <div className="container mx-auto max-w-3xl px-4 py-6">
            {header}
            {failed && <p className="mt-4 text-sm text-red-600">{t('studio.err.generic')}</p>}
            {studios && canOpen && joinLink && <StudioJoin onJoined={() => void load()} />}

            {studios?.map((s) => (
                <section key={s.id} className={`${card} mt-6`} aria-labelledby={`studio-${s.id}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 id={`studio-${s.id}`} className="text-lg font-semibold text-color_text">
                                {s.name}
                            </h2>
                            <p className="text-sm text-color_text_sec">
                                {t(s.role === 'OWNER' ? 'studio.roleOwner' : 'studio.roleMember')} · {s.contactEmail}
                                {s.status !== 'ACTIVE' && <> · {t('studio.suspended')}</>}
                            </p>
                            {s.role === 'OWNER' && s.status === 'ACTIVE' && <StudioEdit studio={s} onSaved={() => void load()} />}
                        </div>
                        {s.status === 'ACTIVE' && (
                            <Link href={`/studio/submit?studio=${s.id}`} className={primary}>
                                {t('studio.submitGame')}
                            </Link>
                        )}
                    </div>

                    {s.submissions.length === 0 ? (
                        <p className="mt-4 text-sm text-color_text_sec">{t('studio.noGames')}</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-border_detail">
                            {s.submissions.map((g) => (
                                <li key={g.id} className="py-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium text-color_text">{g.title}</span>
                                        <StatusPill status={g.status} />
                                        <span className="text-xs text-color_text_sec">{t(`play.category.${g.category}` as TranslationKey)}</span>
                                    </div>
                                    {(g.status === 'SUBMITTED' || g.status === 'IN_QA') && (
                                        <p className={`mt-1 text-sm ${g.waitingDays > QA_WORKING_DAYS ? 'text-amber-700 dark:text-amber-300' : 'text-color_text_sec'}`}>
                                            {t('studio.waiting', { n: g.waitingDays, max: QA_WORKING_DAYS })}
                                        </p>
                                    )}
                                    {g.failedGates.length > 0 && (
                                        <p className="mt-2 text-sm text-color_text">
                                            <span className="font-semibold">{t('studio.failedGates')}: </span>
                                            {g.failedGates.map((x) => t(`studio.gate.${x}` as TranslationKey)).join(', ')}
                                        </p>
                                    )}
                                    <RuleChips codes={g.ruleCodes} label={c.rulesCited} />
                                    {g.reviewerNote && (
                                        <p className="mt-2 whitespace-pre-line rounded-md bg-color_main px-3 py-2 text-sm text-color_text">
                                            <span className="font-semibold">{t('studio.note')}: </span>
                                            {g.reviewerNote}
                                        </p>
                                    )}
                                    {g.gameSlug && g.status === 'APPROVED' && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <Link href={`/studio/games/${g.gameSlug}`} className={secondary}>
                                                {t('studio.viewStats')}
                                            </Link>
                                            <Link href={`/play/${g.gameSlug}`} className={secondary}>
                                                {t('studio.openGame')}
                                            </Link>
                                        </div>
                                    )}
                                    {g.canResubmit && (
                                        <Link href={`/studio/submit?id=${g.id}`} className={`${secondary} mt-2 inline-block`}>
                                            {t(g.status === 'REJECTED' ? 'studio.resubmitOnce' : 'studio.resubmit')}
                                        </Link>
                                    )}
                                    {(g.canMessage || g.messages > 0) && (
                                        <SubmissionThread endpoint={`/api/studio/submissions/${g.id}/messages`} side="STUDIO" count={g.messages} />
                                    )}
                                    {g.canWithdraw && (
                                        <button type="button" disabled={busy} onClick={() => void withdraw(g.id)} className="mt-1 block min-h-11 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text">
                                            {c.withdraw}
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                    {s.submissions.some((g) => g.status === 'APPROVED') && (
                        <p className="mt-4 border-t border-border_detail pt-4">
                            <Link href="/studio/launchpad" className={secondary + ' inline-flex min-h-11 items-center'}>{c.launchpad}</Link>
                        </p>
                    )}
                    <StudioExpert expert={s.expert} />
                    <StudioClaims claims={s.claims} onChange={() => void load()} />
                    {s.status === 'ACTIVE' && <StudioMembers studioId={s.id} onChange={() => void load()} />}
                </section>
            ))}

            {studios && canOpen && (
                <form onSubmit={open} className={`${card} mt-6 space-y-3`} aria-labelledby="open-studio">
                    <h2 id="open-studio" className="text-lg font-semibold text-color_text">
                        {t(studios.length ? 'studio.openAnother' : 'studio.openTitle')}
                    </h2>
                    <p className="text-sm text-color_text_sec">{c.openLead}</p>
                    <label className="block text-sm font-medium text-color_text">
                        {t('studio.name')}
                        <input className={`${input} mt-1`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength={2} maxLength={60} required />
                    </label>
                    <label className="block text-sm font-medium text-color_text">
                        {t('studio.email')}
                        <input
                            type="email"
                            className={`${input} mt-1`}
                            value={form.contactEmail}
                            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                            maxLength={255}
                            required
                        />
                    </label>
                    <label className="block text-sm font-medium text-color_text">
                        {c.code}
                        <input
                            className={`${input} mt-1 font-mono uppercase tracking-widest`}
                            value={form.code}
                            onChange={(e) => setForm({ ...form, code: e.target.value })}
                            autoComplete="off"
                            maxLength={12}
                        />
                    </label>
                    <button type="submit" className={primary} disabled={busy}>
                        {t('studio.open')}
                    </button>
                </form>
            )}
            {studios && canOpen && !joinLink && <StudioJoin onJoined={() => void load()} />}
            {studios && !canOpen && <p className="mt-6 text-sm text-color_text_sec">{t('studio.err.limit')}</p>}
            {message && (
                <p role="status" className="mt-3 text-sm text-color_text">
                    {message}
                </p>
            )}
            {studios && <StudioGuide />}
        </div>
    );
}
