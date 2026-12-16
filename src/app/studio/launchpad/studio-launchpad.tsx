'use client';

/** `/studio/launchpad`: a studio plans the next version of a game, then hands in its milestones one by one. */

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { MAX_BUDGET, MAX_MILESTONES, MIN_BUDGET, canCancel, canDeliver, currentMilestone, vnDate, type PrivateRoundView } from '@/src/lib/launchpad/rules';
import { useLaunchpadCopy } from '@/src/app/launchpad/copy';
import { MilestoneList, RoundPill } from '@/src/app/launchpad/parts';
import { fill } from '../copy';
import { StudioGate, api, card, input, primary, secondary } from '../studio-shared';

interface Game {
    slug: string;
    title: string;
    studioName: string;
    busy: boolean;
}
type Failure = { error?: string; fields?: string[] };

const label = 'block text-sm font-medium text-color_text';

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
        <div className="container mx-auto max-w-3xl px-4 py-6">
            <Link href="/studio" className="inline-flex min-h-11 items-center text-sm text-color_accent hover:underline">‹ {c.stToStudio}</Link>
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.stTitle}</h1>
            <p className="mt-2 text-color_text_sec">{c.stLead}</p>
            {status !== 'loading' && (status !== 'authenticated' || blocked) && <StudioGate kind={blocked ? 'age' : 'signin'} next="/studio/launchpad" />}
            {failed && <p className="mt-4 text-sm text-red-600">{c.err.generic}</p>}
            {sent && <p role="status" className="mt-4 font-medium text-color_text">{c.stSent}</p>}
            {data?.games.length === 0 && <p className={`${card} mt-6 text-color_text`}>{c.stNoGames}</p>}

            {data?.rounds.map((r) => (
                <section key={r.id} className={`${card} mt-6`} aria-labelledby={`round-${r.id}`}>
                    <h2 id={`round-${r.id}`} className="break-words text-lg font-semibold text-color_text">{r.gameTitle} {r.version}: {r.title}</h2>
                    <p className="mt-1"><RoundPill status={r.status} /></p>
                    {r.reviewNote && <Note text={r.reviewNote} />}
                    {editing === r.id ? (
                        <PlanForm games={[{ slug: r.gameSlug, title: r.gameTitle, studioName: r.studioName, busy: false }]} from={r} onDone={done} />
                    ) : (
                        <RoundWork round={r} onEdit={() => setEditing(r.id)} onChange={() => void load()} />
                    )}
                </section>
            ))}

            {free.length > 0 && (
                <section className={`${card} mt-6`} aria-labelledby="new-plan">
                    <h2 id="new-plan" className="text-lg font-semibold text-color_text">{c.stNew}</h2>
                    {/* A fresh form after each plan sent. */}
                    <PlanForm key={data?.rounds.length} games={data!.games} onDone={done} />
                </section>
            )}
        </div>
    );
}

function Note({ text }: { text: string }) {
    const { c } = useLaunchpadCopy();
    return (
        <p className="mt-3 whitespace-pre-line break-words rounded-md bg-color_main px-3 py-2 text-sm text-color_text">
            <span className="font-semibold">{c.stNote}: </span>
            {text}
        </p>
    );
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
        <div className="mt-4 space-y-4">
            {r.openedAt && (
                <>
                    <p className="text-sm text-color_text_sec">
                        {fill(c.followers, { n: r.followers })} · {fill(c.supporters, { n: r.supporters })} · {fill(c.testers, { n: r.testers })}
                        <br />
                        {fill(c.stIntended, { amount: vnd(r.intendedVnd) })}
                    </p>
                    <Link href={`/launchpad/${r.id}`} className={`${secondary} inline-flex min-h-11 items-center`}>{c.stView}</Link>
                </>
            )}
            <MilestoneList milestones={r.milestones} closed={!canCancel(r.status)} />
            {r.status === 'CHANGES' && <button type="button" onClick={onEdit} className={`${primary} min-h-11`}>{c.stEdit}</button>}
            {current && canDeliver(r.status, current) && (
                <form
                    className="space-y-3 border-t border-border_detail pt-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void send({ action: 'deliver', ...form });
                    }}
                >
                    <h3 className="font-semibold text-color_text">{fill(c.stDeliver, { n: current.position })}</h3>
                    {current.reviewNote && <Note text={current.reviewNote} />}
                    <label className={label}>
                        {c.stEvidence}
                        <input type="url" required pattern="https://.+" maxLength={500} className={`${input} mt-1`} value={form.evidenceUrl} onChange={(e) => setForm({ ...form, evidenceUrl: e.target.value })} />
                    </label>
                    <label className={label}>
                        {c.stReport}
                        <textarea required minLength={20} maxLength={1000} rows={3} className={`${input} mt-1`} value={form.report} onChange={(e) => setForm({ ...form, report: e.target.value })} />
                    </label>
                    <button type="submit" disabled={busy} className={`${primary} min-h-11`}>{fill(c.stDeliver, { n: current.position })}</button>
                </form>
            )}
            {canCancel(r.status) && !stopping && (
                <button type="button" onClick={() => setStopping(true)} className="block min-h-11 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text">{c.stCancel}</button>
            )}
            {stopping && (
                <form
                    className="space-y-3 border-t border-border_detail pt-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (window.confirm(c.stCancelConfirm)) void send({ action: 'cancel', reason });
                    }}
                >
                    <label className={label}>
                        {c.stCancelReason}
                        <textarea required={!!r.openedAt} minLength={20} maxLength={1000} rows={3} className={`${input} mt-1`} value={reason} onChange={(e) => setReason(e.target.value)} />
                    </label>
                    <button type="submit" disabled={busy} className={`${secondary} min-h-11`}>{c.stCancel}</button>
                </form>
            )}
            {message && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{message}</p>}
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
        <form onSubmit={send} className="mt-4 space-y-4">
            <label className={label}>
                {c.stGame}
                <select className={`${input} mt-1`} value={form.gameSlug} onChange={set('gameSlug')} disabled={!!from}>
                    {games.map((g) => (
                        <option key={g.slug} value={g.slug} disabled={g.busy}>{g.busy ? fill(c.stBusy, { title: g.title }) : g.title}</option>
                    ))}
                </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                <label className={label}>
                    {c.stVersion}
                    <input required maxLength={20} placeholder="1.1" className={`${input} mt-1`} value={form.version} onChange={set('version')} />
                </label>
                <label className={label}>
                    {c.stName}
                    <input required minLength={5} maxLength={80} className={`${input} mt-1`} value={form.title} onChange={set('title')} />
                </label>
            </div>
            <label className={label}>
                {c.stGoals}
                <textarea required minLength={30} maxLength={1500} rows={4} className={`${input} mt-1`} value={form.goals} onChange={set('goals')} />
            </label>
            <label className={label}>
                {c.stBudget}
                <input required type="number" inputMode="numeric" min={MIN_BUDGET} max={MAX_BUDGET} step={1} className={`${input} mt-1`} value={form.budgetVnd} onChange={set('budgetVnd')} />
                <span className="mt-1 block font-normal text-color_text_sec">{c.stBudgetHint}</span>
            </label>
            <label className={label}>
                {c.stBudgetUse}
                <textarea required minLength={20} maxLength={1000} rows={3} className={`${input} mt-1`} value={form.budgetUse} onChange={set('budgetUse')} />
            </label>
            <label className={label}>
                {c.stRisks}
                <textarea required minLength={20} maxLength={1000} rows={3} className={`${input} mt-1`} value={form.risks} onChange={set('risks')} />
            </label>
            <fieldset className="space-y-4">
                <legend className="font-semibold text-color_text">{c.stMilestones}</legend>
                <p className="text-sm text-color_text_sec">{c.stMilestoneHint}</p>
                {steps.map((s, i) => (
                    <div key={i} className="space-y-3 rounded-lg border border-border_detail p-3">
                        <label className={label}>
                            {fill(c.stDeliverable, { n: i + 1 })}
                            <input required minLength={10} maxLength={300} className={`${input} mt-1`} value={s.deliverable} onChange={(e) => setStep(i, { deliverable: e.target.value })} />
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className={label}>
                                {c.stPercent}
                                <input required type="number" inputMode="numeric" min={5} max={100} className={`${input} mt-1`} value={s.percent} onChange={(e) => setStep(i, { percent: e.target.value })} />
                            </label>
                            <label className={label}>
                                {c.stDue}
                                <input required type="date" min={vnDate(new Date(Date.now() + 86_400_000))} className={`${input} mt-1`} value={s.dueOn} onChange={(e) => setStep(i, { dueOn: e.target.value })} />
                            </label>
                        </div>
                        {steps.length > 1 && (
                            <button type="button" onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="min-h-11 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text">{fill(c.stRemove, { n: i + 1 })}</button>
                        )}
                    </div>
                ))}
                <div className="flex flex-wrap items-center gap-4">
                    {steps.length < MAX_MILESTONES && (
                        <button type="button" onClick={() => setSteps([...steps, { deliverable: '', percent: String(Math.max(0, 100 - sum)), dueOn: '' }])} className={`${secondary} min-h-11`}>{c.stAdd}</button>
                    )}
                    <span className={`text-sm font-medium ${sum === 100 ? 'text-color_text' : 'text-amber-800 dark:text-amber-300'}`}>{fill(c.stSum, { n: sum })}</span>
                </div>
            </fieldset>
            {message && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{message}</p>}
            <button type="submit" disabled={busy} className={`${primary} min-h-11`}>{c.stSend}</button>
        </form>
    );
}
