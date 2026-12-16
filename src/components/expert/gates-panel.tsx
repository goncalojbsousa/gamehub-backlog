'use client';

/**
 * S4 · X2 Cổng duyệt: G0–G4 for a commissioned game, G3–G4 for a game a
 * studio sent on its own. Each gate: evidence, an expert and an admin.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { EVIDENCE_KINDS, STOP_ACTIONS, countsAsEvidence, type EvidenceKind, type StopAction } from '@/src/lib/expert/rules';
import type { BriefView, GateView, Overview, SelfTrackView } from '@/src/lib/expert/types';
import { btn, btnMain, call, card, errorKey, field, Notice, Pill, post } from './ui';

type Subject = { kind: 'brief'; id: string } | { kind: 'game'; slug: string };

export function GatesPanel({ data, reload, briefId, selectBrief }: { data: Overview; reload: () => Promise<void>; briefId: string | null; selectBrief: (id: string) => void }) {
    const { t } = useLanguage();
    const [subject, setSubject] = useState<Subject | null>(briefId ? { kind: 'brief', id: briefId } : null);
    const [gates, setGates] = useState<{ title: string; meta: string; gates: GateView[] } | null>(null);
    const [open, setOpen] = useState<string | null>(null);
    const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'bad' } | null>(null);

    const load = useCallback(async () => {
        if (!subject) return setGates(null);
        if (subject.kind === 'brief') {
            const r = await call<BriefView>(`/api/admin/expert/briefs/${subject.id}`);
            if (!r.ok) return setMsg({ text: t(errorKey(r.error)), tone: 'bad' });
            setGates({ title: r.data.title, meta: `${r.data.code} · ${t('xp.version', { v: r.data.version })}${r.data.studioName ? ` · ${r.data.studioName}` : ''}`, gates: r.data.gates });
        } else {
            const r = await call<SelfTrackView>(`/api/admin/expert/gates?slug=${encodeURIComponent(subject.slug)}`);
            if (!r.ok) return setGates(null);
            setGates({ title: r.data.title, meta: t('xp.gate.selfSent'), gates: r.data.gates });
        }
    }, [subject, t]);
    useEffect(() => {
        void load();
    }, [load]);

    async function openTrack(slug: string) {
        const r = await post('/api/admin/expert/gates', { gameSlug: slug });
        if (!r.ok) return setMsg({ text: t(errorKey(r.error)), tone: 'bad' });
        await reload();
        setSubject({ kind: 'game', slug });
    }

    const value = subject ? (subject.kind === 'brief' ? `b:${subject.id}` : `g:${subject.slug}`) : '';
    const current = gates?.gates.find((g) => g.id === open) ?? gates?.gates.find((g) => g.status !== 'PASSED') ?? null;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1 text-sm text-color_text_sec">
                    {t('xp.gate.subject')}
                    <select
                        value={value}
                        onChange={(e) => {
                            const x = e.target.value;
                            setOpen(null);
                            if (x.startsWith('b:')) {
                                setSubject({ kind: 'brief', id: x.slice(2) });
                                selectBrief(x.slice(2));
                            } else if (x.startsWith('g:')) setSubject({ kind: 'game', slug: x.slice(2) });
                            else setSubject(null);
                        }}
                        className={`${field} mt-1`}
                    >
                        <option value="">—</option>
                        <optgroup label={t('xp.gate.ordered')}>
                            {data.briefs.map((b) => <option key={b.id} value={`b:${b.id}`}>{b.code} · {b.title}</option>)}
                        </optgroup>
                        <optgroup label={t('xp.gate.selfSent')}>
                            {data.studioGames.filter((g) => g.track).map((g) => <option key={g.slug} value={`g:${g.slug}`}>{g.title}</option>)}
                        </optgroup>
                    </select>
                </label>
                {data.viewer.isAdmin && data.studioGames.some((g) => !g.track) && (
                    <label className="text-sm text-color_text_sec">
                        {t('xp.gate.openTrack')}
                        <select value="" onChange={(e) => e.target.value && openTrack(e.target.value)} className={`${field} mt-1`}>
                            <option value="">—</option>
                            {data.studioGames.filter((g) => !g.track).map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
                        </select>
                    </label>
                )}
            </div>
            <Notice text={msg?.text ?? null} tone={msg?.tone} />
            {gates && (
                <>
                    <header className="flex flex-wrap items-baseline gap-2">
                        <h2 className="text-lg font-semibold text-color_text">{gates.title}</h2>
                        <span className="text-sm text-color_text_sec">{gates.meta}</span>
                    </header>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        {gates.gates.map((g) => (
                            <button key={g.id} onClick={() => setOpen(g.id)} className={`${card} text-left ${current?.id === g.id ? 'ring-2 ring-color_accent' : ''}`}>
                                <span className="flex items-center justify-between gap-2">
                                    <span className="text-base font-bold text-color_text">{g.gate}</span>
                                    <GateStatusPill g={g} />
                                </span>
                                <span className="mt-1 block text-sm font-semibold text-color_text">{t(`xp.gate.${g.gate}` as TranslationKey)}</span>
                                <span className="mt-1 block text-xs text-color_text_sec">{t(`xp.gate.${g.gate}.need` as TranslationKey)}</span>
                                <span className="mt-2 block text-xs text-color_text_sec">👥 {[g.expertBy, g.adminBy].filter(Boolean).join(' + ') || t('xp.gate.who')}</span>
                                {g.payoutPct > 0 && (
                                    <span className="mt-2 block rounded bg-amber-50 px-2 py-1 text-xs text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
                                        {g.paidAt ? t('xp.gate.paid', { pct: g.payoutPct }) : t('xp.gate.payout', { pct: g.payoutPct })}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    {current && <GateDetail key={current.id} g={current} data={data} after={async (m) => { setMsg(m); await load(); }} />}
                </>
            )}
        </div>
    );
}

function GateStatusPill({ g }: { g: GateView }) {
    const { t } = useLanguage();
    if (g.status === 'PASSED') return <Pill tone="ok">{t('xp.gate.passed')}</Pill>;
    if (g.status === 'CHANGES') return <Pill tone="bad">{t('xp.gate.changes')}</Pill>;
    if (g.blockers.includes('order')) return <Pill tone="mute">{t('xp.gate.notYet')}</Pill>;
    return <Pill tone="info">{t('xp.gate.reviewing')}</Pill>;
}

function GateDetail({ g, data, after }: { g: GateView; data: Overview; after: (m: { text: string; tone: 'ok' | 'bad' } | null) => Promise<void> }) {
    const { t } = useLanguage();
    const [kind, setKind] = useState<EvidenceKind>(g.gate === 'G1' ? 'DEVICE' : 'BUILD');
    const [title, setTitle] = useState('');
    const [detail, setDetail] = useState('');
    const [device, setDevice] = useState('');
    const [url, setUrl] = useState('');
    const [note, setNote] = useState('');
    const [stop, setStop] = useState<StopAction | null>(null);
    const v = data.viewer;
    const reviewer = v.isAdmin || v.expert?.tier === 'F1';
    const passed = g.status === 'PASSED';

    async function act(body: unknown, done: TranslationKey) {
        const r = await post(`/api/admin/expert/gates/${g.id}`, body);
        await after(r.ok ? { text: t(done), tone: 'ok' } : { text: t(errorKey(r.error)), tone: 'bad' });
        return r.ok;
    }
    async function addEvidence(e: React.FormEvent) {
        e.preventDefault();
        const ok = await act({ action: 'evidence', kind, title, detail, url: url.trim() || null, device: kind === 'DEVICE' ? device : null }, 'xp.saved');
        if (ok) {
            setTitle('');
            setDetail('');
            setDevice('');
            setUrl('');
        }
    }

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <section className={`${card} space-y-3`}>
                <h3 className="font-semibold text-color_text">{t('xp.gate.evidenceFor', { gate: g.gate })}</h3>
                <ul className="divide-y divide-border_detail">
                    {g.evidence.map((e) => (
                        <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-color_text">{e.title} <span className="text-xs text-color_text_sec">· {t(`xp.ev.${e.kind}` as TranslationKey)}{e.device ? ` · ${e.device}` : ''}</span></p>
                                {e.detail && <p className="text-xs text-color_text_sec">{e.detail}</p>}
                                {e.url && <a href={e.url} target="_blank" rel="noopener noreferrer nofollow" className="text-xs text-color_accent underline">{t('xp.open')}</a>}
                                {!countsAsEvidence(e.kind) && <p className="text-xs text-amber-700 dark:text-amber-300">{t('xp.ev.reference')}</p>}
                            </div>
                            {reviewer && !passed ? (
                                <select aria-label={t('xp.ev.status')} value={e.status} onChange={(x) => act({ action: 'mark', evidenceId: e.id, status: x.target.value }, 'xp.saved')} className={`${field} w-32`}>
                                    {(['PENDING', 'OK', 'REVIEW'] as const).map((s) => <option key={s} value={s}>{t(`xp.ev.st.${s}` as TranslationKey)}</option>)}
                                </select>
                            ) : (
                                <Pill tone={e.status === 'OK' ? 'ok' : e.status === 'REVIEW' ? 'wait' : 'mute'}>{t(`xp.ev.st.${e.status}` as TranslationKey)}</Pill>
                            )}
                        </li>
                    ))}
                    {!g.evidence.length && <li className="py-2 text-sm text-color_text_sec">{t('xp.ev.none')}</li>}
                </ul>
                {!passed && (
                    <form onSubmit={addEvidence} className="space-y-2 border-t border-border_detail pt-3">
                        <div className="flex gap-2">
                            <select aria-label={t('xp.ev.kind')} value={kind} onChange={(e) => setKind(e.target.value as EvidenceKind)} className={`${field} w-40`}>
                                {EVIDENCE_KINDS.map((k) => <option key={k} value={k}>{t(`xp.ev.${k}` as TranslationKey)}</option>)}
                            </select>
                            <input required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('xp.ev.title')} aria-label={t('xp.ev.title')} className={field} />
                        </div>
                        {kind === 'DEVICE' && <input required minLength={2} maxLength={60} value={device} onChange={(e) => setDevice(e.target.value)} placeholder={t('xp.ev.device')} aria-label={t('xp.ev.device')} className={field} />}
                        <input maxLength={300} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder={t('xp.ev.detail')} aria-label={t('xp.ev.detail')} className={field} />
                        <input type="url" pattern="https://.*" maxLength={500} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" aria-label={t('xp.ev.url')} className={field} />
                        <button className={btn}>{t('xp.ev.add')}</button>
                    </form>
                )}
            </section>
            <section className={`${card} space-y-3`}>
                <h3 className="font-semibold text-color_text">{g.gate === 'G1' ? t('xp.gate.stopTitle') : t('xp.gate.decide')}</h3>
                {g.gate === 'G1' && <p className="text-sm text-color_text">{t('xp.gate.stopRule')}</p>}
                {g.note && <p className="rounded-lg bg-color_hover p-2 text-sm text-color_text">{g.note}{g.stopAction ? ` · ${t(`xp.stop.${g.stopAction}` as TranslationKey)}` : ''}</p>}
                {!passed && g.blockers.length > 0 && (
                    <ul className="space-y-1 text-xs text-red-700 dark:text-red-300">
                        {g.blockers.map((b) => <li key={b}>• {t(`xp.err.${b}` as TranslationKey)}</li>)}
                    </ul>
                )}
                {reviewer && !passed && g.gate !== 'G0' && (
                    <>
                        <button onClick={() => act({ action: 'approve' }, 'xp.gate.approved')} className={`${btnMain} w-full`}>✓ {t('xp.gate.approve', { gate: g.gate })}</button>
                        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} placeholder={t('xp.gate.note')} aria-label={t('xp.gate.note')} className={field} />
                        {g.gate === 'G1' && (
                            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('xp.gate.stopTitle')}>
                                {STOP_ACTIONS.map((s) => (
                                    <button type="button" key={s} role="radio" aria-checked={stop === s} onClick={() => setStop(s)} className={`${btn} ${stop === s ? 'border-color_text' : ''}`}>
                                        {t(`xp.stop.${s}` as TranslationKey)}
                                    </button>
                                ))}
                            </div>
                        )}
                        <button disabled={note.trim().length < 3} onClick={() => act({ action: 'changes', note, stopAction: g.gate === 'G1' ? stop : null }, 'xp.saved')} className={`${btn} w-full`}>
                            {t('xp.gate.needsWork')}
                        </button>
                    </>
                )}
                {g.gate === 'G0' && !passed && <p className="text-sm text-color_text_sec">{t('xp.gate.g0Hint')}</p>}
                {passed && v.isAdmin && g.payoutPct > 0 && !g.paidAt && <button onClick={() => act({ action: 'paid' }, 'xp.saved')} className={btn}>{t('xp.gate.markPaid', { pct: g.payoutPct })}</button>}
                {g.payoutPct > 0 && <p className="text-xs text-color_text_sec">{t('xp.gate.payoutRule')}</p>}
            </section>
        </div>
    );
}
