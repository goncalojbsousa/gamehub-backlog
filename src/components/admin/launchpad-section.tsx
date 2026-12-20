'use client';

/** Admin · Launchpad: review version plans, start the work, accept each milestone on its proof. */

import { useCallback, useEffect, useState } from 'react';
import { useLaunchpadCopy } from '@/src/app/[lang]/launchpad/copy';
import { MilestoneList, RoundPill } from '@/src/app/[lang]/launchpad/parts';
import { api } from '@/src/app/[lang]/friends/friends-shared';
import { fill } from '@/src/app/[lang]/studio/copy';
import { FUNDINGS, adminActions, currentMilestone, needsNote, type AdminAction, type Funding, type PrivateRoundView } from '@/src/lib/launchpad/rules';

const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';
const field = 'w-full rounded-lg border border-border_detail bg-color_main px-3 py-2 text-sm text-color_text';

export function LaunchpadSection() {
    const { c } = useLaunchpadCopy();
    const [closed, setClosed] = useState(false);
    const [rows, setRows] = useState<PrivateRoundView[] | null>(null);
    const load = useCallback(async () => {
        const r = await api<{ rows: PrivateRoundView[] }>(`/api/admin/launchpad${closed ? '?closed=1' : ''}`).catch(() => null);
        setRows(r?.ok ? r.data.rows : []);
    }, [closed]);
    useEffect(() => {
        void load();
    }, [load]);

    return (
        <section aria-labelledby="ad-launchpad" className="space-y-4">
            <h3 id="ad-launchpad" className="text-lg font-semibold text-color_text">{c.adTitle}</h3>
            <div className="flex flex-wrap gap-2">
                {[false, true].map((v) => (
                    <button key={String(v)} type="button" aria-pressed={closed === v} onClick={() => setClosed(v)} className={`${btn} ${closed === v ? 'bg-color_hover' : ''}`}>{v ? c.adClosed : c.adActive}</button>
                ))}
            </div>
            {rows?.length === 0 && <p className="text-sm text-color_text_sec">{c.adNone}</p>}
            {rows?.map((r) => <Item key={r.id} round={r} onChange={() => void load()} />)}
        </section>
    );
}

function Item({ round: r, onChange }: { round: PrivateRoundView; onChange: () => void }) {
    const { c, vnd, date } = useLaunchpadCopy();
    const [note, setNote] = useState('');
    const [funding, setFunding] = useState<Funding | ''>('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const current = currentMilestone(r.milestones);
    const actions = adminActions(r.status, current);

    async function act(action: AdminAction) {
        if (needsNote(action) && !note.trim()) return setMessage(c.adNeedNote);
        if (action === 'start' && !funding) return setMessage(c.adNeedFunding);
        setBusy(true);
        setMessage(null);
        const res = await api<{ error?: string }>(`/api/admin/launchpad/${r.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ action, ...(note.trim() ? { note } : {}), ...(action === 'start' ? { funding } : {}) }),
        }).catch(() => null);
        setBusy(false);
        if (!res?.ok) return setMessage(c.err[res?.data.error ?? ''] ?? c.err.generic);
        setNote('');
        onChange();
    }

    return (
        <article className="space-y-3 rounded-lg border border-border_detail p-4">
            <h4 className="break-words font-semibold text-color_text">{r.gameTitle} {r.version}: {r.title} <RoundPill status={r.status} /></h4>
            <p className="text-sm text-color_text_sec">
                {r.studioName} · <a href={`mailto:${r.studioEmail}`} className="underline">{r.studioEmail}</a> · {date(r.submittedAt)} · {c.budget}: {vnd(r.budgetVnd)}
                {r.funding && <> · {c.funding[r.funding]}</>}
            </p>
            {r.openedAt && (
                <p className="text-sm text-color_text_sec">
                    {fill(c.followers, { n: r.followers })} · {fill(c.supporters, { n: r.supporters })} · {fill(c.testers, { n: r.testers })} · {fill(c.stIntended, { amount: vnd(r.intendedVnd) })}
                </p>
            )}
            <dl className="space-y-2 text-sm text-color_text">
                {([[c.goals, r.goals], [c.budgetUse, r.budgetUse], [c.risks, r.risks], [c.stopped, r.closingNote], [c.stNote, r.reviewNote]] as const).map(([name, text]) => text && (
                    <div key={name}>
                        <dt className="font-semibold">{name}</dt>
                        <dd className="whitespace-pre-line break-words">{text}</dd>
                    </div>
                ))}
            </dl>
            <MilestoneList milestones={r.milestones} closed={actions.length === 0 && r.status !== 'BUILDING'} />
            {actions.length > 0 && (
                <div className="space-y-3 border-t border-border_detail pt-3">
                    {actions.includes('accept') && current && (
                        <p className="text-sm text-color_text">{fill(c.adPayHint, { percent: current.percent, amount: vnd(Math.round((r.budgetVnd * current.percent) / 100)) })}</p>
                    )}
                    {actions.includes('start') && (
                        <label className="block text-sm font-medium text-color_text">
                            {c.adFunding}
                            <select className={`${field} mt-1`} value={funding} onChange={(e) => setFunding(e.target.value as Funding | '')}>
                                <option value="" />
                                {FUNDINGS.map((f) => <option key={f} value={f}>{c.funding[f]}</option>)}
                            </select>
                        </label>
                    )}
                    <label className="block text-sm font-medium text-color_text">
                        {c.adNote}
                        <textarea rows={2} maxLength={1000} className={`${field} mt-1`} value={note} onChange={(e) => setNote(e.target.value)} />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {actions.map((a) => <button key={a} type="button" disabled={busy} onClick={() => void act(a)} className={btn}>{c.adAction[a]}</button>)}
                    </div>
                </div>
            )}
            {message && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{message}</p>}
        </article>
    );
}
