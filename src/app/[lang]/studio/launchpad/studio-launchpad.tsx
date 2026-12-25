'use client';

/** `/studio/launchpad`: a studio plans the next version of a game, then hands in its milestones one by one. */

import Link from '@/src/components/locale-link';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { MAX_BUDGET, MAX_MILESTONES, MIN_BUDGET, canCancel, canDeliver, currentMilestone, vnDate, type PrivateRoundView } from '@/src/lib/launchpad/rules';
import { useLaunchpadCopy } from '@/src/app/[lang]/launchpad/copy';
import { MilestoneList, RoundPill, RoundProgress } from '@/src/app/[lang]/launchpad/parts';
import { cardImageUrl } from '@/src/data/playcombo';
import { Bar, Cover, Hero, Icon, Note as TeamNote, Steps, Wrap, ui } from '@/src/components/studio-ui';
import { fill } from '../copy';
import { StudioGate, api, card, input, primary, secondary } from '../studio-shared';

interface Game {
    slug: string;
    title: string;
    studioName: string;
    busy: boolean;
}
type Failure = { error?: string; fields?: string[] };

const label = ui.label;

/** The first problem the server named, in words. */
function useProblem() {
    const { c } = useLaunchpadCopy();
    return (d: Failure) => c.err[d.fields?.find((f) => f in c.err) ?? ''] ?? c.err[d.error ?? ''] ?? c.err.generic;
}

export function StudioLaunchpad() {
    const { c } = useLaunchpadCopy();
    const { status } = useSession();
    const [data, setData] = useState<{ games: Game[]; rounds: PrivateRoundView[] } | null>(null);
    const [blocked, setBlocked] = useState(false);
    const [failed, setFailed] = useState(false);
    const [editing, setEditing] = useState<string | null>(null);
    const [sent, setSent] = useState(false);

    const load = useCallback(async () => {
        const r = await api<{ games: Game[]; rounds: PrivateRoundView[]; error?: string }>('/api/launchpad/rounds').catch(() => null);
        if (r?.ok) setData(r.data);
        else if (r?.status === 403) setBlocked(true);
        else setFailed(true);
    }, []);
    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    const done = () => {
        setEditing(null);
        setSent(true);
        void load();
    };
    const free = data?.games.filter((g) => !g.busy) ?? [];
    return (
        <>
            <Hero back={{ href: '/studio', label: c.stToStudio }} title={c.stTitle} lead={c.stLead} size="md" overlap />
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="grid min-w-0 gap-6">
                        {status !== 'loading' && (status !== 'authenticated' || blocked) && <StudioGate kind={blocked ? 'age' : 'signin'} next="/studio/launchpad" />}
                        {failed && <p className={`${card} ${ui.error}`}>{c.err.generic}</p>}
                        {sent && (
                            <p role="status" className={`${card} flex items-center gap-3 font-medium text-color_text`}>
                                <Icon name="check" className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                {c.stSent}
                            </p>
                        )}
                        {status === 'authenticated' && !data && !blocked && !failed && <div aria-hidden="true" className={`${card} h-64 animate-pulse motion-reduce:animate-none`} />}
                        {data?.games.length === 0 && (
                            <div className={`${card} flex gap-3 text-color_text`}>
                                <Icon name="gamepad" className="mt-0.5 h-5 w-5 text-color_text_sec" />
                                <p className="text-[17px] leading-relaxed">{c.stNoGames}</p>
                            </div>
                        )}

                        {data?.rounds.map((r) => (
                            <section key={r.id} className={`${card} shadow-lg`} aria-labelledby={`round-${r.id}`}>
                                <div className="flex gap-4">
                                    <Cover title={r.gameTitle} src={r.gameImage ? cardImageUrl(r.gameImage, 320) : null} className="hidden aspect-[16/10] w-36 flex-none rounded-xl sm:block" />
                                    <div className="min-w-0">
                                        <RoundPill status={r.status} />
                                        <h2 id={`round-${r.id}`} className={`mt-2 break-words ${ui.h2}`}>{r.gameTitle} {r.version}: {r.title}</h2>
                                    </div>
                                </div>
                                {r.reviewNote && <TeamNote label={c.stNote}>{r.reviewNote}</TeamNote>}
                                {editing === r.id ? (
                                    <PlanForm games={[{ slug: r.gameSlug, title: r.gameTitle, studioName: r.studioName, busy: false }]} from={r} onDone={done} />
                                ) : (
                                    <RoundWork round={r} onEdit={() => setEditing(r.id)} onChange={() => void load()} />
                                )}
                            </section>
                        ))}

                        {free.length > 0 && (
                            <section className={card} aria-labelledby="new-plan">
                                <h2 id="new-plan" className={`flex items-center gap-2.5 ${ui.h2}`}>
                                    <Icon name="plus" className="h-6 w-6 text-color_text_sec" />
                                    {c.stNew}
                                </h2>
                                {/* A fresh form after each plan sent. */}
                                <PlanForm key={data?.rounds.length} games={data!.games} onDone={done} />
                            </section>
                        )}
                    </div>
                    <aside className={`${card} lg:sticky lg:top-28`} aria-labelledby="lp-how">
                        <h2 id="lp-how" className={`${ui.h3} mb-5`}>{c.stepsTitle}</h2>
                        <Steps layout="column" steps={c.steps.map(([title, text]) => ({ title, text }))} />
                        <Link href="/launchpad" className={`${ui.link} mt-4`}>
                            {c.back}
                            <Icon name="next" className="h-4 w-4" />
                        </Link>
                    </aside>
                </div>
            </Wrap>
        </>
    );
}

function Note({ text }: { text: string }) {
    const { c } = useLaunchpadCopy();
    return <TeamNote label={c.stNote}>{text}</TeamNote>;
}

function RoundWork({ round: r, onEdit, onChange }: { round: PrivateRoundView; onEdit: () => void; onChange: () => void }) {
    const { c, vnd } = useLaunchpadCopy();
    const problem = useProblem();
    const [form, setForm] = useState({ evidenceUrl: '', report: '' });
    const [stopping, setStopping] = useState(false);
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const current = currentMilestone(r.milestones);

    async function send(body: object) {
        setBusy(true);
        setMessage(null);
        const res = await api<Failure>(`/api/launchpad/rounds/${r.id}`, { method: 'PATCH', body: JSON.stringify(body) }).catch(() => null);
        setBusy(false);
        if (!res?.ok) return setMessage(problem(res?.data ?? {}));
        setForm({ evidenceUrl: '', report: '' });
        setStopping(false);
        onChange();
    }

    return (
        <div className="mt-5 space-y-5">
            <RoundProgress round={r} size="lg" />
            {r.openedAt && (
                <div className={`${ui.inset} flex flex-wrap items-center justify-between gap-3`}>
                    <div className="text-[15px] text-color_text">
                        <p className="flex flex-wrap gap-x-4 gap-y-1">
                            <span className="inline-flex items-center gap-1.5"><Icon name="users" className="h-4 w-4 text-color_text_sec" />{fill(c.followers, { n: r.followers })}</span>
                            <span className="inline-flex items-center gap-1.5"><Icon name="heart" className="h-4 w-4 text-color_text_sec" />{fill(c.supporters, { n: r.supporters })}</span>
                            <span className="inline-flex items-center gap-1.5"><Icon name="flask" className="h-4 w-4 text-color_text_sec" />{fill(c.testers, { n: r.testers })}</span>
                        </p>
                        <p className="mt-1 font-semibold">{fill(c.stIntended, { amount: vnd(r.intendedVnd) })}</p>
                    </div>
                    <Link href={`/launchpad/${r.id}`} className={secondary}>
                        {c.stView}
                        <Icon name="external" className="h-4 w-4" />
                    </Link>
                </div>
            )}
            <MilestoneList milestones={r.milestones} closed={!canCancel(r.status)} />
            {r.status === 'CHANGES' && <button type="button" onClick={onEdit} className={primary}>{c.stEdit}</button>}
            {current && canDeliver(r.status, current) && (
                <form
                    className="space-y-4 border-t border-border_detail pt-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void send({ action: 'deliver', ...form });
                    }}
                >
                    <h3 className={ui.h3}>{fill(c.stDeliver, { n: current.position })}</h3>
                    {current.reviewNote && <Note text={current.reviewNote} />}
                    <label className={label}>
                        {c.stEvidence}
                        <input type="url" required pattern="https://.+" maxLength={500} className={`${input} mt-1.5`} value={form.evidenceUrl} onChange={(e) => setForm({ ...form, evidenceUrl: e.target.value })} />
                    </label>
                    <label className={label}>
                        {c.stReport}
                        <textarea required minLength={20} maxLength={1000} rows={3} className={`${input} mt-1.5`} value={form.report} onChange={(e) => setForm({ ...form, report: e.target.value })} />
                    </label>
                    <button type="submit" disabled={busy} className={`${primary}`}>{fill(c.stDeliver, { n: current.position })}</button>
                </form>
            )}
            {canCancel(r.status) && !stopping && (
                <button type="button" onClick={() => setStopping(true)} className={ui.quiet}>{c.stCancel}</button>
            )}
            {stopping && (
                <form
                    className="space-y-4 border-t border-border_detail pt-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (window.confirm(c.stCancelConfirm)) void send({ action: 'cancel', reason });
                    }}
                >
                    <label className={label}>
                        {c.stCancelReason}
                        <textarea required={!!r.openedAt} minLength={20} maxLength={1000} rows={3} className={`${input} mt-1.5`} value={reason} onChange={(e) => setReason(e.target.value)} />
                    </label>
                    <button type="submit" disabled={busy} className={`${secondary}`}>{c.stCancel}</button>
                </form>
            )}
            {message && <p role="alert" className="text-[15px] text-color_error">{message}</p>}
        </div>
    );
}

function PlanForm({ games, from, onDone }: { games: Game[]; from?: PrivateRoundView; onDone: () => void }) {
    const { c } = useLaunchpadCopy();
    const problem = useProblem();
    const [form, setForm] = useState({
        gameSlug: from?.gameSlug ?? games.find((g) => !g.busy)?.slug ?? '',
        version: from?.version ?? '',
        title: from?.title ?? '',
        goals: from?.goals ?? '',
        budgetVnd: from ? String(from.budgetVnd) : '',
        budgetUse: from?.budgetUse ?? '',
        risks: from?.risks ?? '',
    });
    const [steps, setSteps] = useState<{ deliverable: string; percent: string; dueOn: string }[]>(
        from?.milestones.map((m) => ({ deliverable: m.deliverable, percent: String(m.percent), dueOn: m.dueOn })) ?? [{ deliverable: '', percent: '100', dueOn: '' }]
    );
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const sum = steps.reduce((n, s) => n + (Number(s.percent) || 0), 0);
    const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
    const setStep = (i: number, patch: Partial<(typeof steps)[number]>) => setSteps(steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));

    async function send(e: React.FormEvent) {
        e.preventDefault();
        if (sum !== 100) return setMessage(c.err.percent);
        setBusy(true);
        setMessage(null);
        const plan = { ...form, budgetVnd: Number(form.budgetVnd), milestones: steps.map((s) => ({ ...s, percent: Number(s.percent) })) };
        const r = await api<Failure>(from ? `/api/launchpad/rounds/${from.id}` : '/api/launchpad/rounds', {
            method: from ? 'PATCH' : 'POST',
            body: JSON.stringify(from ? { action: 'edit', plan } : plan),
        }).catch(() => null);
        setBusy(false);
        if (r?.ok) onDone();
        else setMessage(problem(r?.data ?? {}));
    }

    return (
        <form onSubmit={send} className="mt-5 space-y-5">
            <label className={label}>
                {c.stGame}
                <select className={`${input} mt-1.5`} value={form.gameSlug} onChange={set('gameSlug')} disabled={!!from}>
                    {games.map((g) => (
                        <option key={g.slug} value={g.slug} disabled={g.busy}>{g.busy ? fill(c.stBusy, { title: g.title }) : g.title}</option>
                    ))}
                </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                <label className={label}>
                    {c.stVersion}
                    <input required maxLength={20} placeholder="1.1" className={`${input} mt-1.5`} value={form.version} onChange={set('version')} />
                </label>
                <label className={label}>
                    {c.stName}
                    <input required minLength={5} maxLength={80} className={`${input} mt-1.5`} value={form.title} onChange={set('title')} />
                </label>
            </div>
            <label className={label}>
                {c.stGoals}
                <textarea required minLength={30} maxLength={1500} rows={4} className={`${input} mt-1.5`} value={form.goals} onChange={set('goals')} />
            </label>
            <label className={label}>
                {c.stBudget}
                <input required type="number" inputMode="numeric" min={MIN_BUDGET} max={MAX_BUDGET} step={1} className={`${input} mt-1.5`} value={form.budgetVnd} onChange={set('budgetVnd')} />
                <span className={ui.hint}>{c.stBudgetHint}</span>
            </label>
            <label className={label}>
                {c.stBudgetUse}
                <textarea required minLength={20} maxLength={1000} rows={3} className={`${input} mt-1.5`} value={form.budgetUse} onChange={set('budgetUse')} />
            </label>
            <label className={label}>
                {c.stRisks}
                <textarea required minLength={20} maxLength={1000} rows={3} className={`${input} mt-1.5`} value={form.risks} onChange={set('risks')} />
            </label>
            <fieldset className="space-y-4">
                <legend className={ui.h3}>{c.stMilestones}</legend>
                <p className="text-[15px] text-color_text_sec">{c.stMilestoneHint}</p>
                {steps.map((s, i) => (
                    <div key={i} className="space-y-3 rounded-xl border border-border_detail bg-color_main p-4">
                        <label className={label}>
                            {fill(c.stDeliverable, { n: i + 1 })}
                            <input required minLength={10} maxLength={300} className={`${input} mt-1.5`} value={s.deliverable} onChange={(e) => setStep(i, { deliverable: e.target.value })} />
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className={label}>
                                {c.stPercent}
                                <input required type="number" inputMode="numeric" min={5} max={100} className={`${input} mt-1.5`} value={s.percent} onChange={(e) => setStep(i, { percent: e.target.value })} />
                            </label>
                            <label className={label}>
                                {c.stDue}
                                <input required type="date" min={vnDate(new Date(Date.now() + 86_400_000))} className={`${input} mt-1.5`} value={s.dueOn} onChange={(e) => setStep(i, { dueOn: e.target.value })} />
                            </label>
                        </div>
                        {steps.length > 1 && (
                            <button type="button" onClick={() => setSteps(steps.filter((_, j) => j !== i))} className={ui.quiet}>{fill(c.stRemove, { n: i + 1 })}</button>
                        )}
                    </div>
                ))}
                <div className="flex flex-wrap items-center gap-4">
                    {steps.length < MAX_MILESTONES && (
                        <button type="button" onClick={() => setSteps([...steps, { deliverable: '', percent: String(Math.max(0, 100 - sum)), dueOn: '' }])} className={`${secondary}`}>{c.stAdd}</button>
                    )}
                    <div className="min-w-[12rem] flex-1">
                        <Bar value={Math.min(100, sum)} label={fill(c.stSum, { n: sum })} />
                    </div>
                </div>
            </fieldset>
            {message && <p role="alert" className="text-[15px] text-color_error">{message}</p>}
            <button type="submit" disabled={busy} className={`${primary}`}>{c.stSend}</button>
        </form>
    );
}
