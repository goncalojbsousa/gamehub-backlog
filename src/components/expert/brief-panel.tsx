'use client';

/**
 * S4 · X1 Đề bài game: an F1 expert writes the brief, an admin locks it at G0
 * with them; after that it changes only through an approved change request.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { DEFAULT_KILLS, LOOP_MAX, LOOP_MIN, MAX_EXTRA_KILLS, REQ_KINDS, VERBS, briefMissing, type ReqKind, type Verb } from '@/src/lib/expert/rules';
import type { BriefView, Overview } from '@/src/lib/expert/types';
import { btn, btnMain, call, card, errorKey, field, Notice, patch, Pill, post } from './ui';

interface Req {
    code?: string;
    kind: ReqKind;
    text: string;
    owner: string;
}

export function statusPill(status: BriefView['status'], t: (k: TranslationKey) => string) {
    return <Pill tone={status === 'LOCKED' ? 'ok' : status === 'DRAFT' ? 'wait' : 'mute'}>{t(`xp.brief.status.${status}` as TranslationKey)}</Pill>;
}

export function BriefPanel({ data, reload, selected, select }: { data: Overview; reload: () => Promise<void>; selected: string | null; select: (id: string | null) => void }) {
    const { t } = useLanguage();
    const canWrite = data.viewer.isAdmin || data.viewer.expert?.tier === 'F1';
    const [title, setTitle] = useState('');
    const [msg, setMsg] = useState<string | null>(null);

    async function create(e: React.FormEvent) {
        e.preventDefault();
        const r = await post<{ id: string }>('/api/admin/expert/briefs', { title });
        if (!r.ok) return setMsg(t(errorKey(r.error)));
        setTitle('');
        setMsg(null);
        await reload();
        select(r.data.id);
    }

    return (
        <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
            <aside className="space-y-3">
                {canWrite && (
                    <form onSubmit={create} className={`${card} space-y-2`}>
                        <label className="block text-sm text-color_text_sec">
                            {t('xp.brief.new')}
                            <input required minLength={2} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('xp.brief.titleHint')} className={`${field} mt-1`} />
                        </label>
                        <button className={btnMain}>{t('xp.brief.create')}</button>
                        <Notice text={msg} />
                    </form>
                )}
                <ul className="space-y-2">
                    {data.briefs.map((b) => (
                        <li key={b.id}>
                            <button onClick={() => select(b.id)} className={`w-full rounded-xl border p-3 text-left ${selected === b.id ? 'border-color_text' : 'border-border_detail'} bg-color_main hover:bg-color_hover`}>
                                <span className="block text-sm font-semibold text-color_text">{b.title}</span>
                                <span className="mt-1 flex flex-wrap items-center gap-1 text-xs text-color_text_sec">
                                    <span className="font-mono">{b.code}</span> · {t('xp.version', { v: b.version })} {statusPill(b.status, t)}
                                </span>
                            </button>
                        </li>
                    ))}
                    {!data.briefs.length && <li className="text-sm text-color_text_sec">{t('xp.brief.none')}</li>}
                </ul>
            </aside>
            {selected ? <BriefEditor key={selected} id={selected} data={data} reloadAll={reload} /> : <p className="text-sm text-color_text_sec">{t('xp.brief.pick')}</p>}
        </div>
    );
}

function BriefEditor({ id, data, reloadAll }: { id: string; data: Overview; reloadAll: () => Promise<void> }) {
    const { t } = useLanguage();
    const [b, setB] = useState<BriefView | null>(null);
    const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'bad' } | null>(null);
    const [busy, setBusy] = useState(false);
    // Draft form state
    const [f, setF] = useState<{ title: string; audience: string; minDevice: string; verbs: Verb[]; loopSeconds: number; loopText: string; extraKills: string[]; d1Pct: number; d7Pct: number; studioId: string | null; reqs: Req[] } | null>(null);

    const load = useCallback(async () => {
        const r = await call<BriefView>(`/api/admin/expert/briefs/${id}`);
        if (!r.ok) return setMsg({ text: t(errorKey(r.error)), tone: 'bad' });
        setB(r.data);
        setF({
            title: r.data.title, audience: r.data.audience, minDevice: r.data.minDevice, verbs: r.data.verbs, loopSeconds: r.data.loopSeconds,
            loopText: r.data.loopText, extraKills: r.data.extraKills, d1Pct: r.data.d1Pct, d7Pct: r.data.d7Pct, studioId: r.data.studioId,
            reqs: r.data.requirements.filter((q) => !q.retired).map((q) => ({ code: q.code, kind: q.kind, text: q.text, owner: q.owner })),
        });
    }, [id, t]);
    useEffect(() => {
        void load();
    }, [load]);

    if (!b || !f) return <div className="h-40 animate-pulse rounded-xl bg-color_hover" />;
    const draft = b.status === 'DRAFT';
    const v = data.viewer;
    const canEdit = draft && (v.isAdmin || v.expert?.tier === 'F1');
    const missing = briefMissing({ ...f, requirements: f.reqs.filter((r) => r.text.trim().length >= 3).length });

    async function run(p: Promise<{ ok: boolean; error?: string }>, done: TranslationKey) {
        setBusy(true);
        const r = await p;
        setBusy(false);
        setMsg(r.ok ? { text: t(done), tone: 'ok' } : { text: t(errorKey((r as { error: string }).error)), tone: 'bad' });
        await load();
        await reloadAll();
        return r.ok;
    }
    const save = () =>
        run(
            patch(`/api/admin/expert/briefs/${id}`, {
                title: f.title, audience: f.audience, minDevice: f.minDevice, verbs: f.verbs, loopSeconds: f.loopSeconds, loopText: f.loopText,
                extraKills: f.extraKills.filter((k) => k.trim()), d1Pct: f.d1Pct, d7Pct: f.d7Pct, studioId: f.studioId,
                requirements: f.reqs.filter((r) => r.text.trim()).map((r) => (r.code ? { code: r.code, text: r.text, owner: r.owner } : { kind: r.kind, text: r.text, owner: r.owner })),
            }),
            'xp.saved',
        );
    const set = <K extends keyof typeof f>(k: K, val: (typeof f)[K]) => setF({ ...f, [k]: val });
    const toggleVerb = (x: Verb) => set('verbs', f.verbs.includes(x) ? f.verbs.filter((y) => y !== x) : f.verbs.length < 3 ? [...f.verbs, x] : f.verbs);

    return (
        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
            <section className={`${card} space-y-4`}>
                <header className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-color_text">{b.title}</h2>
                    <Pill tone="info"><span className="font-mono">{b.code}</span></Pill>
                    <span className="text-xs text-color_text_sec">{t('xp.version', { v: b.version })}</span>
                    {statusPill(b.status, t)}
                </header>
                <fieldset disabled={!canEdit} className="space-y-4">
                    {canEdit && (
                        <label className="block text-sm text-color_text_sec">
                            {t('xp.brief.title')}
                            <input value={f.title} maxLength={80} onChange={(e) => set('title', e.target.value)} className={`${field} mt-1`} />
                        </label>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block text-sm text-color_text_sec">
                            {t('xp.brief.audience')}
                            <input value={f.audience} maxLength={120} onChange={(e) => set('audience', e.target.value)} className={`${field} mt-1`} />
                        </label>
                        <label className="block text-sm text-color_text_sec">
                            {t('xp.brief.minDevice')}
                            <input value={f.minDevice} maxLength={120} onChange={(e) => set('minDevice', e.target.value)} className={`${field} mt-1`} />
                        </label>
                    </div>
                    <div>
                        <p className="text-sm text-color_text_sec">{t('xp.brief.verbs')}</p>
                        <div className="mt-1 flex flex-wrap gap-2">
                            {VERBS.map((x) => (
                                <button type="button" key={x} aria-pressed={f.verbs.includes(x)} onClick={() => toggleVerb(x)} className={`min-h-11 rounded-full border px-4 text-sm ${f.verbs.includes(x) ? 'border-color_accent bg-color_accent text-white' : 'border-border_detail text-color_text'}`}>
                                    {t(`xp.verb.${x}` as TranslationKey)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-color_text_sec">
                            {t('xp.brief.loop', { s: f.loopSeconds })}
                            <input type="range" min={LOOP_MIN} max={LOOP_MAX} step={5} value={f.loopSeconds} onChange={(e) => set('loopSeconds', Number(e.target.value))} className="mt-1 w-full" />
                        </label>
                        <textarea value={f.loopText} maxLength={500} rows={3} onChange={(e) => set('loopText', e.target.value)} aria-label={t('xp.brief.loopText')} placeholder={t('xp.brief.loopText')} className={`${field} mt-1`} />
                    </div>
                    <div>
                        <p className="text-sm text-color_text_sec">{t('xp.brief.reqs')}</p>
                        {!canEdit ? (
                            <ul className="mt-1 divide-y divide-border_detail">
                                {b.requirements.map((r) => (
                                    <li key={r.code} className={`grid grid-cols-[auto_1fr] gap-x-3 py-2 text-sm sm:grid-cols-[7rem_1fr_auto] ${r.retired ? 'line-through opacity-60' : ''}`}>
                                        <span className="font-mono text-xs font-semibold leading-5 text-color_accent">{r.code}</span>
                                        <span className="text-right text-xs leading-5 text-color_text_sec sm:order-last">{r.owner}</span>
                                        <span className="col-span-2 min-w-0 text-color_text sm:col-span-1">{r.text}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="mt-1 space-y-2">
                                {f.reqs.map((r, i) => (
                                    <div key={r.code ?? `new-${i}`} className="flex flex-wrap items-center gap-2">
                                        {r.code ? (
                                            <span className="w-28 font-mono text-xs font-semibold text-color_accent">{r.code}</span>
                                        ) : (
                                            <select aria-label={t('xp.brief.reqKind')} value={r.kind} onChange={(e) => set('reqs', f.reqs.map((q, j) => (j === i ? { ...q, kind: e.target.value as ReqKind } : q)))} className={`${field} w-28`}>
                                                {REQ_KINDS.map((k) => <option key={k} value={k}>G9-{k}</option>)}
                                            </select>
                                        )}
                                        <input aria-label={t('xp.brief.reqText')} value={r.text} maxLength={300} onChange={(e) => set('reqs', f.reqs.map((q, j) => (j === i ? { ...q, text: e.target.value } : q)))} className={`${field} min-w-0 flex-1`} />
                                        <input aria-label={t('xp.brief.reqOwner')} placeholder={t('xp.brief.reqOwner')} value={r.owner} maxLength={40} onChange={(e) => set('reqs', f.reqs.map((q, j) => (j === i ? { ...q, owner: e.target.value } : q)))} className={`${field} w-36`} />
                                        <button type="button" onClick={() => set('reqs', f.reqs.filter((_, j) => j !== i))} className={btn} aria-label={t('xp.remove')}>×</button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => set('reqs', [...f.reqs, { kind: 'GAME', text: '', owner: '' }])} className={btn}>{t('xp.brief.addReq')}</button>
                            </div>
                        )}
                    </div>
                </fieldset>
            </section>

            <div className="space-y-4">
                <section className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
                    <h3 className="font-semibold text-color_text">{t('xp.kills')}</h3>
                    <ul className="mt-2 space-y-1 text-sm text-color_text">
                        {DEFAULT_KILLS.map((k) => <li key={k}>• {t(`xp.kill.${k}` as TranslationKey)}</li>)}
                        {!canEdit && f.extraKills.map((k, i) => <li key={i}>• {k}</li>)}
                    </ul>
                    {canEdit && (
                        <div className="mt-2 space-y-2">
                            {f.extraKills.map((k, i) => (
                                <div key={i} className="flex gap-2">
                                    <input aria-label={t('xp.brief.extraKill')} value={k} maxLength={160} onChange={(e) => set('extraKills', f.extraKills.map((x, j) => (j === i ? e.target.value : x)))} className={field} />
                                    <button type="button" onClick={() => set('extraKills', f.extraKills.filter((_, j) => j !== i))} className={btn} aria-label={t('xp.remove')}>×</button>
                                </div>
                            ))}
                            {f.extraKills.length < MAX_EXTRA_KILLS && <button type="button" onClick={() => set('extraKills', [...f.extraKills, ''])} className={btn}>{t('xp.brief.addKill')}</button>}
                        </div>
                    )}
                </section>
                <section className={card}>
                    <h3 className="font-semibold text-color_text">{t('xp.thresholds')}</h3>
                    <ul className="mt-2 space-y-1 text-sm text-color_text">
                        <li>• {t('xp.metric.crashFreePct')} ≥ 99%</li>
                        <li>• {t('xp.metric.loadSec')} ≤ 5 s</li>
                        <li>• {t('xp.metric.firstRoundPct')} ≥ 85%</li>
                        <li>• {t('xp.metric.likePct')} ≥ 80%</li>
                        <li>• {t('xp.metric.playMin')} ≥ 3 · {t('xp.metric.over3Pct')} ≥ 25% <span className="text-xs text-color_text_sec">({t('xp.soft.playPair')})</span></li>
                    </ul>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                        <label className="text-sm text-color_text_sec">
                            {t('xp.metric.d1Pct')} ≥ %
                            <input type="number" min={0} max={100} disabled={!canEdit} value={f.d1Pct} onChange={(e) => set('d1Pct', Number(e.target.value))} className={`${field} mt-1`} />
                        </label>
                        <label className="text-sm text-color_text_sec">
                            {t('xp.metric.d7Pct')} ≥ %
                            <input type="number" min={0} max={100} disabled={!canEdit} value={f.d7Pct} onChange={(e) => set('d7Pct', Number(e.target.value))} className={`${field} mt-1`} />
                        </label>
                    </div>
                    {data.viewer.isAdmin && (
                        <label className="mt-3 block text-sm text-color_text_sec">
                            {t('xp.brief.studio')}
                            <select disabled={!canEdit} value={f.studioId ?? ''} onChange={(e) => set('studioId', e.target.value || null)} className={`${field} mt-1`}>
                                <option value="">—</option>
                                {data.studios.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </label>
                    )}
                    {!data.viewer.isAdmin && b.studioName && <p className="mt-3 text-sm text-color_text_sec">{t('xp.brief.studio')}: {b.studioName}</p>}
                </section>

                <Notice text={msg?.text ?? null} tone={msg?.tone} />
                {draft && (
                    <div className="space-y-2">
                        {missing.length > 0 && <p className="text-xs text-color_text_sec">{t('xp.brief.missing', { list: missing.map((m) => t(`xp.brief.miss.${m}` as TranslationKey)).join(', ') })}</p>}
                        {b.submitted && <p className="text-sm text-color_text">{t('xp.brief.submitted')}</p>}
                        <div className="grid grid-cols-2 gap-2">
                            {canEdit && <button disabled={busy} onClick={save} className={btn}>{t('xp.brief.save')}</button>}
                            {v.expert?.tier === 'F1' && !b.submitted && (
                                <button disabled={busy} onClick={async () => (await save()) && run(post(`/api/admin/expert/briefs/${id}`, { action: 'submit' }), 'xp.brief.sent')} className={btnMain}>
                                    {t('xp.brief.submit')}
                                </button>
                            )}
                            {v.isAdmin && b.submitted && (
                                <button disabled={busy} onClick={() => run(post(`/api/admin/expert/briefs/${id}`, { action: 'lock' }), 'xp.brief.lockedOk')} className={btnMain}>
                                    {t('xp.brief.lock')}
                                </button>
                            )}
                        </div>
                    </div>
                )}
                {b.status === 'LOCKED' && <ChangeBox b={b} data={data} run={run} />}
            </div>
        </div>
    );
}

const PATCH_LABELS: Record<string, TranslationKey> = {
    title: 'xp.brief.title', audience: 'xp.brief.audience', minDevice: 'xp.brief.minDevice', verbs: 'xp.brief.verbs', loopText: 'xp.brief.loopText',
    extraKills: 'xp.kills', d1Pct: 'xp.metric.d1Pct', d7Pct: 'xp.metric.d7Pct',
};

/** A change request in words: new values, requirements added, codes retired. */
function patchLines(patch: Record<string, unknown>, t: (k: TranslationKey, p?: Record<string, string | number>) => string): string[] {
    const out: string[] = [];
    for (const [k, v] of Object.entries(patch)) {
        if (k === 'add' && Array.isArray(v)) for (const r of v as { kind: string; text: string }[]) out.push(`+ G9-${r.kind}: ${r.text}`);
        else if (k === 'retire' && Array.isArray(v)) for (const c of v as string[]) out.push(`− ${t('xp.change.retire', { code: c })}`);
        else if (k === 'loopSeconds') out.push(t('xp.brief.loop', { s: Number(v) }));
        else if (k === 'verbs' && Array.isArray(v)) out.push(`${t('xp.brief.verbs')}: ${(v as string[]).map((x) => t(`xp.verb.${x}` as TranslationKey)).join(', ')}`);
        else if (PATCH_LABELS[k]) out.push(`${t(PATCH_LABELS[k])}: ${Array.isArray(v) ? v.join('; ') : String(v)}`);
    }
    return out;
}

function ChangeBox({ b, data, run }: { b: BriefView; data: Overview; run: (p: Promise<{ ok: boolean; error?: string }>, done: TranslationKey) => Promise<boolean> }) {
    const { t } = useLanguage();
    const [reason, setReason] = useState('');
    const [loopText, setLoopText] = useState('');
    const [addText, setAddText] = useState('');
    const [addKind, setAddKind] = useState<ReqKind>('GAME');
    const [retire, setRetire] = useState<string[]>([]);
    const canAsk = data.viewer.isAdmin || data.viewer.expert?.tier === 'F1';
    const pending = b.changes.find((c) => c.status === 'PENDING');

    async function ask(e: React.FormEvent) {
        e.preventDefault();
        const patchBody: Record<string, unknown> = { add: addText.trim() ? [{ kind: addKind, text: addText.trim(), owner: '' }] : [], retire };
        if (loopText.trim()) patchBody.loopText = loopText.trim();
        if (await run(post(`/api/admin/expert/briefs/${b.id}`, { action: 'change', reason, patch: patchBody }), 'xp.change.sent')) {
            setReason('');
            setLoopText('');
            setAddText('');
            setRetire([]);
        }
    }

    return (
        <section className={`${card} space-y-3`}>
            <h3 className="font-semibold text-color_text">{t('xp.change.title')}</h3>
            <p className="text-xs text-color_text_sec">{t('xp.change.rule')}</p>
            {pending && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm dark:bg-amber-900/30">
                    <p className="text-color_text">{pending.reason}</p>
                    <ul className="mt-1 space-y-0.5 text-xs text-color_text_sec">
                        {patchLines(pending.patch, t).map((l, i) => <li key={i}>{l}</li>)}
                    </ul>
                    <p className="mt-1 text-xs text-color_text_sec">{pending.requestedBy}</p>
                    {data.viewer.isAdmin && !pending.mine && (
                        <div className="mt-2 flex gap-2">
                            <button onClick={() => run(post(`/api/admin/expert/briefs/${b.id}`, { action: 'decide', changeId: pending.id, approve: true }), 'xp.change.approved')} className={btnMain}>{t('xp.change.approve')}</button>
                            <button onClick={() => run(post(`/api/admin/expert/briefs/${b.id}`, { action: 'decide', changeId: pending.id, approve: false }), 'xp.change.rejected')} className={btn}>{t('xp.change.reject')}</button>
                        </div>
                    )}
                </div>
            )}
            {canAsk && !pending && (
                <form onSubmit={ask} className="space-y-2">
                    <input required minLength={5} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('xp.change.reason')} aria-label={t('xp.change.reason')} className={field} />
                    <textarea value={loopText} maxLength={500} rows={2} onChange={(e) => setLoopText(e.target.value)} placeholder={t('xp.change.loop')} aria-label={t('xp.change.loop')} className={field} />
                    <div className="flex gap-2">
                        <select aria-label={t('xp.brief.reqKind')} value={addKind} onChange={(e) => setAddKind(e.target.value as ReqKind)} className={`${field} w-28`}>
                            {REQ_KINDS.map((k) => <option key={k} value={k}>G9-{k}</option>)}
                        </select>
                        <input value={addText} maxLength={300} onChange={(e) => setAddText(e.target.value)} placeholder={t('xp.change.add')} aria-label={t('xp.change.add')} className={field} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {b.requirements.filter((r) => !r.retired).map((r) => (
                            <label key={r.code} className="flex min-h-11 items-center gap-1 text-xs text-color_text_sec">
                                <input type="checkbox" checked={retire.includes(r.code)} onChange={(e) => setRetire(e.target.checked ? [...retire, r.code] : retire.filter((c) => c !== r.code))} />
                                {t('xp.change.retire', { code: r.code })}
                            </label>
                        ))}
                    </div>
                    <button className={btnMain}>{t('xp.change.send')}</button>
                </form>
            )}
            <ul className="space-y-1 text-xs text-color_text_sec">
                {b.changes.filter((c) => c.status !== 'PENDING').map((c) => (
                    <li key={c.id}>{c.status === 'APPROVED' ? `✓ ${c.toVersion}` : '✗'} · {c.reason}</li>
                ))}
            </ul>
        </section>
    );
}
