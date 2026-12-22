'use client';

/**
 * E1 · `/studio`: how the portal works, open a studio, then follow each
 * game the studio sent (status, review note, working days waited).
 * Signed-in adults only; up to 3 studios each. The owner edits the studio
 * and invites members; `?join=CODE` opens the join form first.
 */

import { Manifesto } from '@/src/components/manifesto';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { MAX_STUDIOS_PER_USER, QA_WORKING_DAYS, LAUNCHPAD_STAGES } from '@/src/lib/studio/rules';
import type { StudioView as Studio } from '@/src/lib/studio/server';
import { STATUS_TONE, StatusPill, StudioGate, api, useStudioError } from './studio-shared';
import { Hero, Icon, Note, Pill, Wrap, ui } from '@/src/components/studio-ui';
import type { SubmissionStatus } from '@/src/lib/studio/rules';
import type { QaEta } from '@/src/lib/studio/qa-eta';
import dynamic from 'next/dynamic';
import { StudioGuide } from './studio-guide';

// Only a signed-in studio sees these, after its data arrives: kept out of the first load.
const StudioClaims = dynamic(() => import('./studio-claims').then((m) => m.StudioClaims));
const StudioExpert = dynamic(() => import('./studio-expert').then((m) => m.StudioExpert));
const StudioEdit = dynamic(() => import('./studio-members').then((m) => m.StudioEdit));
const StudioJoin = dynamic(() => import('./studio-members').then((m) => m.StudioJoin));
const StudioMembers = dynamic(() => import('./studio-members').then((m) => m.StudioMembers));
// G2 · inbox and how to be told (doc 55), after the studio list arrives.
const StudioNotices = dynamic(() => import('./studio-notices').then((m) => m.StudioNotices));
import { useStudioCopy } from './copy';
import { TryLink } from './try-link';
import { AWARD_KEYS, findJam, jamPath } from '@/src/lib/jams/rules';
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
    const [sent, setSent] = useState(false);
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

    // G2: a notice links to `#submission-…` or `#expert-…`, which exist only once the studios arrive.
    const loaded = studios !== null;
    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (loaded && /^(submission|expert)-[0-9a-f-]{36}$/.test(id)) document.getElementById(id)?.scrollIntoView({ block: 'center' });
    }, [loaded]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setJoinLink(params.has('join'));
        if (params.has('sent')) {
            // Said once after /studio/submit, then dropped from the address so a reload does not repeat it.
            setSent(true);
            params.delete('sent');
            const rest = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : ''));
        }
        setHere(window.location.pathname + window.location.search);
    }, []);

    const hero = (gate?: React.ReactNode) => (
        <Hero title={t('studio.title')} lead={t('studio.lead')} size="md" overlap={!gate} visual={gate ?? <Manifesto variant="studio" onBand />}>
            {gate && <Manifesto variant="studio" onBand />}
        </Hero>
    );
    // While the session loads, show what most visitors (and search engines) get: the
    // public page. It is in the first HTML and holds the page's height, so the
    // footer does not jump (an empty box here left /studio without a heading).
    if (status !== 'authenticated' || blocked) {
        return (
            <>
                {/* Kept in place but hidden while the session loads, so a signed-in studio never sees "Đăng nhập" flash. */}
                {hero(
                    <div className={status === 'loading' ? 'invisible' : undefined} aria-hidden={status === 'loading' || undefined}>
                        <StudioGate kind={blocked ?? 'signin'} next={here} onBand />
                    </div>,
                )}
                <StudioGuide />
            </>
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
        <>
            {hero()}
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                <div className={`grid items-start gap-6 ${studios && canOpen ? 'lg:grid-cols-[minmax(0,1fr)_360px]' : ''}`}>
                    <div className="grid min-w-0 gap-6">
                        {failed && (
                            <div role="alert" className={`${ui.card} flex flex-wrap items-center justify-between gap-3`}>
                                <p className={ui.error}>{t('studio.err.load')}</p>
                                <button
                                    type="button"
                                    className={ui.secondary}
                                    onClick={() => {
                                        setFailed(false);
                                        void load();
                                    }}
                                >
                                    {t('error.retry')}
                                </button>
                            </div>
                        )}
                        {sent && (
                            <p role="status" className={`${ui.card} text-[17px] text-color_text`}>
                                {t('studio.sent', { max: QA_WORKING_DAYS })}
                            </p>
                        )}
                        {studios && canOpen && joinLink && <StudioJoin onJoined={() => void load()} />}
                        {studios && studios.length > 0 && <StudioNotices />}
                        {!studios && !failed && <div aria-hidden="true" className={`${ui.card} h-64 animate-pulse motion-reduce:animate-none`} />}
                        {studios?.map((s) => (
                            <section key={s.id} className={`${ui.card} shadow-lg`} aria-labelledby={`studio-${s.id}`}>
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <h2 id={`studio-${s.id}`} className={ui.h2}>
                                            {s.name}
                                        </h2>
                                        <p className="mt-1 break-words text-[15px] text-color_text_sec">
                                            {t(s.role === 'OWNER' ? 'studio.roleOwner' : 'studio.roleMember')} · {s.contactEmail}
                                            {s.status !== 'ACTIVE' && <> · {t('studio.suspended')}</>}
                                        </p>
                                    </div>
                                    {s.status === 'ACTIVE' && (
                                        <Link href={`/studio/submit?studio=${s.id}`} className={ui.primary}>
                                            <Icon name="plus" className="h-4 w-4" />
                                            {t('studio.submitGame')}
                                        </Link>
                                    )}
                                </div>
                                {s.role === 'OWNER' && s.status === 'ACTIVE' && <StudioEdit studio={s} onSaved={() => void load()} />}
                                {s.jamAwards?.length ? (
                                    <ul aria-label={c.awardsTitle} className="mt-4 flex flex-wrap gap-2">
                                        {s.jamAwards.flatMap((a) => {
                                            const jam = findJam(a.jam);
                                            return jam ? [{ ...a, jam }] : [];
                                        }).map((a) => (
                                            <li key={`${a.jam.slug}-${a.award}`}>
                                                <Link href={jamPath(a.jam)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400 bg-amber-100 px-4 py-1 text-sm font-semibold text-stone-900 hover:bg-amber-200">
                                                    <span aria-hidden="true">🏆</span>
                                                    {t(a.jam.copy.name)} · {t(AWARD_KEYS[a.award])} · {a.game}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : null}
                                <Tally statuses={s.submissions.map((g) => g.status)} />

                                {s.submissions.length === 0 ? (
                                    <p className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-border_detail px-4 py-5 text-[15px] text-color_text_sec">
                                        <Icon name="gamepad" className="h-5 w-5" />
                                        {t('studio.noGames')}
                                    </p>
                                ) : (
                                    <ul className="mt-5 divide-y divide-border_detail overflow-hidden rounded-xl border border-border_detail">
                                        {s.submissions.map((g) => (
                                            <li key={g.id} id={`submission-${g.id}`} className="scroll-mt-28 bg-color_main px-4 py-4 sm:px-5 target:ring-2 target:ring-inset target:ring-sui-accent">
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                                    <span className="mr-auto min-w-0 break-words text-[17px] font-semibold text-color_text">{g.title}</span>
                                                    <span className="text-[13px] text-color_text_sec">{t(`play.category.${g.category}` as TranslationKey)}</span>
                                                    <StatusPill status={g.status} />
                                                </div>
                                                {(g.status === 'SUBMITTED' || g.status === 'IN_QA') &&
                                                    (g.eta ? (
                                                        <QaEtaLine eta={g.eta} />
                                                    ) : (
                                                        <p className={`mt-2 flex items-center gap-2 text-[15px] ${g.waitingDays > QA_WORKING_DAYS ? 'text-orange-700 dark:text-orange-300' : 'text-color_text_sec'}`}>
                                                            <Icon name="clock" className="h-4 w-4" />
                                                            {t('studio.waiting', { n: g.waitingDays, max: QA_WORKING_DAYS })}
                                                        </p>
                                                    ))}
                                                {g.failedGates.length > 0 && (
                                                    <p className="mt-2 text-[15px] text-color_text">
                                                        <span className="font-semibold">{t('studio.failedGates')}: </span>
                                                        {g.failedGates.map((x) => t(`studio.gate.${x}` as TranslationKey)).join(', ')}
                                                    </p>
                                                )}
                                                <RuleChips codes={g.ruleCodes} label={c.rulesCited} />
                                                {g.reviewerNote && <Note label={t('studio.note')}>{g.reviewerNote}</Note>}
                                                {((g.status !== 'WITHDRAWN' && s.status === 'ACTIVE') || (g.gameSlug && g.status === 'APPROVED') || g.canResubmit || g.canWithdraw) && (
                                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                                        {g.gameSlug && g.status === 'APPROVED' && (
                                                            <>
                                                                <Link href={`/studio/games/${g.gameSlug}`} className={ui.secondary}>
                                                                    <Icon name="chart" className="h-4 w-4" />
                                                                    {t('studio.viewStats')}
                                                                </Link>
                                                                {s.status === 'ACTIVE' && (
                                                                    <Link href={`/studio/games/${g.gameSlug}/builds`} className={ui.secondary}>
                                                                        <Icon name="send" className="h-4 w-4" />
                                                                        {c.builds}
                                                                    </Link>
                                                                )}
                                                                {s.status === 'ACTIVE' && g.stage && LAUNCHPAD_STAGES.includes(g.stage) && (
                                                                    <Link href="/studio/launchpad" className={ui.secondary}>
                                                                        <Icon name="flag" className="h-4 w-4" />
                                                                        {c.planLaunchpad}
                                                                    </Link>
                                                                )}
                                                                {g.live ? (
                                                                    <Link href={`/play/${g.gameSlug}`} className={ui.secondary}>
                                                                        <Icon name="play" className="h-4 w-4" />
                                                                        {t('studio.openGame')}
                                                                    </Link>
                                                                ) : (
                                                                    <Pill tone="muted">{t('studio.offShelf')}</Pill>
                                                                )}
                                                            </>
                                                        )}
                                                        {s.status === 'ACTIVE' && g.status !== 'WITHDRAWN' && <TryLink id={g.id} />}
                                                        {g.canResubmit && (
                                                            <Link href={`/studio/submit?id=${g.id}`} className={ui.primary}>
                                                                {t(g.status === 'REJECTED' ? 'studio.resubmitOnce' : 'studio.resubmit')}
                                                            </Link>
                                                        )}
                                                        {g.canWithdraw && (
                                                            <button type="button" disabled={busy} onClick={() => void withdraw(g.id)} className={`${ui.quiet} px-2`}>
                                                                {c.withdraw}
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                                {(g.canMessage || g.messages > 0) && (
                                                    <SubmissionThread endpoint={`/api/studio/submissions/${g.id}/messages`} side="STUDIO" count={g.messages} />
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {s.submissions.some((g) => g.status === 'APPROVED') && (
                                    <Link
                                        href="/studio/launchpad"
                                        className="mt-5 flex min-h-11 items-center gap-3 rounded-xl bg-sui-band px-4 py-3 text-[15px] font-semibold text-sui-ink hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                    >
                                        <Icon name="flag" className="h-5 w-5 text-sui-accent" />
                                        <span className="mr-auto">{c.launchpad}</span>
                                        <Icon name="next" className="h-4 w-4" />
                                    </Link>
                                )}
                                <div id={`expert-${s.id}`} className="scroll-mt-28">
                                    <StudioExpert expert={s.expert} />
                                </div>
                                <StudioClaims claims={s.claims} onChange={() => void load()} />
                                {s.status === 'ACTIVE' && <StudioMembers studioId={s.id} onChange={() => void load()} />}
                            </section>
                        ))}
                        {studios?.some((s) => s.status === 'ACTIVE') && (
                            <Link
                                href="/studio/insights"
                                className={`${ui.card} flex min-h-11 items-center gap-4 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent`}
                            >
                                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sui-accent text-sui-accent-ink">
                                    <Icon name="chart" className="h-5 w-5" />
                                </span>
                                <span className="mr-auto min-w-0">
                                    <span className="block text-[17px] font-semibold text-color_text">{c.insights}</span>
                                    <span className="block text-[15px] text-color_text_sec">{c.insightsLead}</span>
                                </span>
                                <Icon name="next" className="h-4 w-4 shrink-0 text-color_text_sec" />
                            </Link>
                        )}
                        {studios && !canOpen && <p className="text-[15px] text-color_text_sec">{t('studio.err.limit')}</p>}
                    </div>

                    {studios && canOpen && (
                        <aside className="grid gap-6 lg:sticky lg:top-28">
                            <form onSubmit={open} className={`${ui.card} space-y-4 ${studios.length ? '' : 'shadow-lg'}`} aria-labelledby="open-studio">
                                <h2 id="open-studio" className={ui.h3}>
                                    {t(studios.length ? 'studio.openAnother' : 'studio.openTitle')}
                                </h2>
                                <p className="text-[15px] leading-relaxed text-color_text_sec">{c.openLead}</p>
                                <label className={ui.label}>
                                    {t('studio.name')}
                                    <input className={`${ui.input} mt-1.5`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength={2} maxLength={60} required />
                                </label>
                                <label className={ui.label}>
                                    {t('studio.email')}
                                    <input
                                        type="email"
                                        className={`${ui.input} mt-1.5`}
                                        value={form.contactEmail}
                                        onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                                        maxLength={255}
                                        required
                                    />
                                </label>
                                <label className={ui.label}>
                                    {c.code}
                                    <input
                                        className={`${ui.input} mt-1.5 font-mono uppercase`}
                                        value={form.code}
                                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                                        autoComplete="off"
                                        maxLength={12}
                                    />
                                </label>
                                <button type="submit" className={`${ui.primary} w-full`} disabled={busy}>
                                    {t('studio.open')}
                                </button>
                            </form>
                            {!joinLink && <StudioJoin onJoined={() => void load()} />}
                        </aside>
                    )}
                </div>
                {message && (
                    <p role="status" className="mt-4 text-[15px] text-color_text">
                        {message}
                    </p>
                )}
            </Wrap>
            {studios && <StudioGuide />}
        </>
    );
}

/**
 * G7 · Expected QA result instead of "waited n/5 days": a date from the real
 * queue, said to be an estimate, next to the committed 5-working-day date.
 */
function QaEtaLine({ eta }: { eta: QaEta }) {
    const { t, locale } = useLanguage();
    const day = (iso: string, weekday: boolean) =>
        new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale, { ...(weekday ? { weekday: 'long' } : {}), day: '2-digit', month: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' });
    return (
        <div className="mt-2 text-[15px]">
            <p className={`flex items-center gap-2 font-semibold ${eta.late ? 'text-orange-700 dark:text-orange-300' : 'text-color_text'}`}>
                <Icon name="clock" className="h-4 w-4" />
                {t('studio.eta.date', { date: day(eta.date, true) })}
            </p>
            <p className="mt-0.5 pl-6 text-[13px] leading-snug text-color_text_sec">
                {t('studio.eta.note', { n: eta.ahead, deadline: day(eta.deadline, false) })}
                {eta.late && <> {t('studio.eta.late')}</>}
            </p>
        </div>
    );
}

/** How many games sit in each state: the studio's board at a glance. */
function Tally({ statuses }: { statuses: SubmissionStatus[] }) {
    const { t } = useLanguage();
    const counts = statuses.reduce<Partial<Record<SubmissionStatus, number>>>((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {});
    const order: SubmissionStatus[] = ['APPROVED', 'IN_QA', 'SUBMITTED', 'CHANGES', 'REJECTED', 'WITHDRAWN'];
    const shown = order.filter((x) => counts[x]);
    if (shown.length < 2) return null;
    return (
        <ul className="mt-5 flex flex-wrap gap-2">
            {shown.map((x) => (
                <li key={x}>
                    <Pill tone={STATUS_TONE[x]}>
                        <span className="tabular-nums">{counts[x]}</span> {t(`studio.status.${x}` as TranslationKey)}
                    </Pill>
                </li>
            ))}
        </ul>
    );
}
